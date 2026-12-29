// Solo dentro un worker temporaneo. Il file rimane nel browser.
importScripts('../vendor/xlsx.full.min.js')

function read(buffer) {
  const magic = new Uint8Array(buffer, 0, 2)
  if (magic[0] !== 80 || magic[1] !== 75) throw Error()
  const book = XLSX.read(buffer, {
    type: 'array', sheets: 0, sheetRows: 1002,
    // Conserva anche le formule senza risultato memorizzato.
    cellFormula: true, sheetStubs: true
  })
  const sheet = book.Sheets[book.SheetNames[0]]
  const area = XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref'])
  if (area.e.r > 1000 || area.e.c > 49) {
    return { error: 'Massimo 1.000 persone e 50 colonne nel primo foglio.' }
  }
  const rows = []
  for (let r = 0; r <= area.e.r; r++) {
    const cells = []
    for (let c = 0; c <= area.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })]
      if (cell?.f || cell?.t === 'e') {
        return { error: `Riga ${r+1} con formula o errore. Incolla solo valori.` }
      }
      cells.push(String(cell?.w ?? cell?.v ?? '').trim())
    }
    if (r === 0 || cells.some(Boolean)) rows.push({ n: r + 1, cells })
  }
  return { rows }
}

self.onmessage = ({ data }) => {
  try {
    if (data.headers) {
      const book = XLSX.utils.book_new()
      const sheet = XLSX.utils.aoa_to_sheet([data.headers])
      sheet['!cols'] = data.headers.map(() => ({ wch: 24 }))
      XLSX.utils.book_append_sheet(book, sheet, 'Personale')
      const buffer = XLSX.write(book, { type: 'array', bookType: 'xlsx' })
      self.postMessage({ buffer }, [buffer])
    } else self.postMessage(read(data))
  } catch {
    self.postMessage({ error: 'File illeggibile. Usa il modello .xlsx senza password.' })
  }
}
