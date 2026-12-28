import { keep, rotate } from './history.js'

// TM-013. Una chiave stabile per ogni reparto della demo.
export function openArchive() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('TurniMano-demo', 2)
    request.onupgradeneeded = event => {
      const db = request.result
      if (!event.oldVersion) db.createObjectStore('drafts', { keyPath: 'id' })
      const copies = db.createObjectStore('copies', {
        keyPath: ['id', 'kind', 'period']
      })
      if (event.oldVersion === 1) {
        const drafts = request.transaction.objectStore('drafts').getAll()
        drafts.onsuccess = () => {
          for (const row of drafts.result) keep(copies, row, 'Versione 0.1')
        }
      }
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('blocked'))
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

// Lettura, controllo revisione e scrittura condividono la transazione.
// La conferma arriva solo quando il browser completa la transazione.
export function access(db, id, change = null) {
  return new Promise((resolve, reject) => {
    const mode = change ? 'readwrite' : 'readonly'
    const tx = db.transaction(['drafts', 'copies'], mode)
    const store = tx.objectStore('drafts')
    const query = store.get(id)
    let row
    tx.onabort = () => reject(tx.error || new Error('aborted'))
    tx.oncomplete = () => resolve(row)
    query.onsuccess = () => {
      row = query.result ?? { id, text: '', rev: 0 }
      if (!change) return
      if (row.rev !== change.rev) {
        row = { ...row, conflict: true }
        return
      }
      const copies = tx.objectStore('copies')
      if (change.manual) {
        keep(copies, row, 'Manuale')
        return
      }
      // Anche una bozza vuota deve poter essere recuperata.
      if (change.restore) keep(copies, row, 'Prima del ripristino')
      row = {
        id,
        text: change.text,
        rev: row.rev + 1,
        time: Date.now()
      }
      store.put(row)
      rotate(copies, row)
      // Collaudo del rollback anche dopo la richiesta di scrittura.
      if (change.simulate) tx.abort()
    }
  })
}
