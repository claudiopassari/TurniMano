import { historyFor } from '../database/history.js'
import { download, readCopy } from './files.js'

const get = id => document.getElementById(id)
const date = value => new Date(value).toLocaleString('it-IT')
const note = text => text === '' ? '(nota vuota)' : text
const title = row => row.kind + (row.period ? ' · ' + row.period : '')

// Confronto per posizione. Una riga assente è diversa da una vuota.
function compare(main, copy) {
  const before = main.text.split('\n')
  const after = copy.text.split('\n')
  const lines = []
  for (let i = 0; i < Math.max(before.length, after.length); i++) {
    if (before[i] === after[i]) continue
    lines.push('Riga ' + (i + 1) + '\nPrincipale: '
      + (before[i] ?? '(assente)') + '\nCopia: ' + (after[i] ?? '(assente)'))
  }
  get('changes').textContent = 'Righe diverse: ' + lines.length
    + ' · Principale rev. ' + main.rev
  get('diff').textContent = lines.join('\n\n') || 'Note identiche'
}

const errors = {
  department: 'File di un altro reparto. Seleziona il reparto corretto.',
  size: 'Il limite per il file è 8 MiB.',
  conflict: 'Bozza cambiata in un’altra scheda. Ricarica la pagina.',
  format: 'File non valido, danneggiato o incompatibile.'
}

export function backups({ lock, unlock, commit }) {
  let main
  let copy
  let writing = false
  let confirming = false
  const tools = get('tools')
  const feedback = get('feedback')
  const file = get('file')
  const use = get('use')

  function open(row) {
    copy = row
    confirming = false
    get('work').hidden = true
    get('archive').hidden = false
    get('preview').hidden = !row
    get('copies').hidden = !!row
    get('compare').hidden = use.hidden = !row
    get('comparison').hidden = true
    get('notice').textContent = ''
    get('mode').textContent = 'Reparto ' + main.id.toUpperCase()
      + (row ? ' · Anteprima in sola lettura' : ' · Copie locali')
    get('mode').focus()
    window.scrollTo(0, 0)
    if (!row) return
    get('description').textContent = title(row) + ' · Rev. ' + row.rev
    get('dates').textContent = 'Copia del ' + date(row.copied)
      + ' · Ultima modifica: ' + (row.time ? date(row.time) : 'nessuna')
    get('content').textContent = note(row.text)
    use.textContent = 'Usa come principale'
    use.disabled = row.text === main.text
    compare(main, row)
  }

  function close(message = '') {
    get('archive').hidden = true
    get('work').hidden = false
    feedback.textContent = message
    unlock()
    get('draft').focus()
  }

  // Il blocco precede ogni lettura asincrona, inclusa quella del file.
  async function run(action) {
    if (tools.disabled) return
    main = lock()
    feedback.textContent = ''
    try {
      if (action === 'export') {
        await download(main)
        return close('Download richiesto. Verifica il file scaricato.')
      }
      if (action === 'import') return open(await readCopy(file.files[0], main.id))
      const rows = await historyFor(main.db, main.id)
      if (action === 'pin') {
        const exists = rows.some(row => row.kind === 'Manuale')
        if (exists && !confirm('Sostituire la copia manuale?')) return close()
        await commit({ manual: true })
        return close('Copia manuale salvata.')
      }
      if (!rows.length) return close('Nessuna copia disponibile.')
      get('copies').replaceChildren()
      for (const row of rows) {
        const button = document.createElement('button')
        button.textContent = title(row) + ' · Rev. ' + row.rev
          + ' · ' + date(row.copied)
        button.onclick = () => open(row)
        get('copies').append(button)
      }
      open(null)
    } catch (error) {
      const fallback = action === 'import' ? errors.format
        : 'Operazione fallita. Controlla spazio e permessi.'
      close(errors[error.message] || fallback)
    }
  }

  for (const action of ['list', 'pin', 'export']) {
    get(action).onclick = () => run(action)
  }
  get('import').onclick = () => {
    file.value = ''
    file.click()
  }
  file.onchange = async () => {
    if (file.files.length) await run('import')
    file.value = ''
  }
  get('back').onclick = () => { if (!writing) close() }
  get('compare').onclick = () => {
    get('comparison').hidden = false
    get('comparison').scrollIntoView({ block: 'end' })
  }

  // Due decisioni distinte. La seconda segue il confronto completo.
  use.onclick = async () => {
    if (writing || !copy) return
    if (!confirming) {
      if (!confirm('Scegliere questa copia per il reparto '
        + main.id.toUpperCase() + '?')) return
      confirming = true
      use.textContent = 'Conferma ripristino'
      get('compare').click()
      return
    }
    if (!confirm(get('changes').textContent
      + '\nSostituire la bozza? La precedente resterà tra le copie.')) {
      confirming = false
      use.textContent = 'Usa come principale'
      return
    }
    writing = true
    try {
      await commit({ restore: true, text: copy.text })
      close('Ripristino completato. Per annullarlo apri “Prima del ripristino”.')
    } catch (error) {
      get('notice').textContent = errors[error.message]
        || 'Ripristino annullato. Verifica lo spazio e riprova.'
      get('notice').scrollIntoView({ block: 'center' })
    } finally {
      writing = false
    }
  }
}
