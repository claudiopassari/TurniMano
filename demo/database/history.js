// Le date identificano periodi civili locali anche al cambio d'ora.
function day(date) {
  const pad = n => String(n).padStart(2, '0')
  return [
    date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())
  ].join('-')
}

export function periods(time) {
  const date = new Date(time)
  const today = day(date)
  date.setDate(date.getDate() - (date.getDay() + 6) % 7)
  return [
    ['Giornaliera', today, 7],
    ['Settimanale', day(date), 4],
    ['Mensile', today.slice(0, 7), 12]
  ]
}

export function keep(store, row, kind, period = '') {
  store.put({ ...row, kind, period, copied: Date.now() })
}

function range(id, kind) {
  const start = kind ? [id, kind] : [id]
  return IDBKeyRange.bound(start, [...start, []])
}

// Gli indici ordinati per data permettono di scartare le sole eccedenze.
export function rotate(store, row) {
  for (const [kind, period, limit] of periods(row.time)) {
    keep(store, row, kind, period)
    const keys = store.getAllKeys(range(row.id, kind))
    keys.onsuccess = () => {
      for (const key of keys.result.slice(0, -limit)) store.delete(key)
    }
  }
}

export function historyFor(db, id) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('copies')
    const query = tx.objectStore('copies').getAll(range(id))
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(
      query.result.sort((a, b) => b.copied - a.copied)
    )
  })
}
