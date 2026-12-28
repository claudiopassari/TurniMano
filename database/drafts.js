// TM-013. Una chiave stabile per ogni reparto della demo.
export function openArchive() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('TurniMano-demo', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore('drafts', { keyPath: 'id' })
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
    const tx = db.transaction('drafts', mode)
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
      row = {
        id,
        text: change.text,
        rev: row.rev + 1,
        time: Date.now()
      }
      store.put(row)
      // Collaudo del rollback anche dopo la richiesta di scrittura.
      if (change.simulate) tx.abort()
    }
  })
}
