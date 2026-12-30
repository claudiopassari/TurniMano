// Un formato chiuso impedisce di importare altri dati nella bozza.
const format = 'TurniMano/nota/1'
const maxBytes = 8 * 1024 * 1024

function payload({ id, text, rev, time }, copied) {
  return { format, id, text, rev, time: time ?? null, copied }
}

async function digest(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data))
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return btoa(String.fromCharCode(...new Uint8Array(hash)))
}

export async function download(row) {
  const data = payload(row, Date.now())
  const hash = await digest(data)
  const file = new Blob([JSON.stringify({ ...data, hash })], {
    type: 'application/json'
  })
  if (file.size > maxBytes) throw new Error('size')
  const link = document.createElement('a')
  link.download = 'TurniMano-' + row.id + '-' + data.copied + '.json'
  link.href = URL.createObjectURL(file)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

function validTime(value) {
  return Number.isSafeInteger(value) && value > 0 && value <= 8640000000000000
}

export async function readCopy(file, id) {
  if (file.size > maxBytes) throw new Error('size')
  const raw = JSON.parse(await file.text())
  const data = payload(raw, raw.copied)
  const valid = raw.format === format
    && Object.keys(raw).length === 7
    && typeof raw.text === 'string'
    && Number.isSafeInteger(raw.rev) && raw.rev >= 0
    && validTime(raw.copied)
    && (raw.rev ? validTime(raw.time) : raw.time === null && raw.text === '')
  if (!valid || raw.hash !== await digest(data)) throw new Error('format')
  if (raw.id !== id) throw new Error('department')
  return { ...data, kind: 'File esterno' }
}
