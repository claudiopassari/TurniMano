import { backups } from './backups.js'
import { openArchive, access } from '../database/drafts.js'

const get = id => document.getElementById(id)
const editor = get('draft')
const buttons = document.querySelectorAll('nav button')
const simulate = get('fail')
let db
let current
let pending = false
let busy = false
let failed = false
let simulateNext = false
let conflict

function show(message, error = false) {
  get('status').textContent = message
  get('status').classList.toggle('error', error)
  get('actions').hidden = !error
  get('other').hidden = !conflict
  get('retry').textContent = conflict ? 'Rileggi versione salvata' : 'Riprova'
  for (const button of buttons) {
    button.disabled = busy || pending || !current
  }
  simulate.disabled = busy || pending || !current
  get('tools').disabled = simulate.disabled
  simulate.textContent = simulateNext
    ? 'Annulla simulazione'
    : 'Simula errore di scrittura'
}

function ready() {
  const { rev, time } = current
  get('version').textContent = rev
    ? 'Revisione ' + rev + ' · ' + new Date(time).toLocaleString('it-IT')
    : 'Nessuna modifica salvata'
  show(rev ? '✓ Salvata sul dispositivo' : 'Pronta per la scrittura')
}

let selected = buttons[0]

async function load(button) {
  selected = button
  get('feedback').textContent = ''
  current = null
  editor.disabled = true
  editor.value = ''
  simulateNext = false
  get('title').textContent = 'Nota di prova · ' + button.textContent
  get('version').textContent = ''
  for (const item of buttons) {
    item.setAttribute('aria-pressed', String(item === button))
  }
  show('Apertura archivio…')
  try {
    db ??= await openArchive()
    current = await access(db, button.dataset.id)
    editor.value = current.text
    editor.disabled = false
    ready()
  } catch {
    db?.close()
    db = null
    show('Archivio non disponibile. Controlla i permessi del sito.', true)
  }
}

// Accorpa i caratteri digitati durante una scrittura in corso.
async function save() {
  if (busy || failed) return
  busy = true
  const simulateError = simulateNext
  simulateNext = false
  show('Salvataggio…')
  try {
    db ??= await openArchive()
    do {
      const text = editor.value
      const result = await access(db, current.id, {
        text, rev: current.rev, simulate: simulateError
      })
      if (result.conflict) {
        conflict = result
        throw new Error('conflict')
      }
      current = result
    } while (editor.value !== current.text)
    pending = busy = false
    ready()
  } catch {
    busy = false
    failed = true
    if (conflict) {
      get('other').textContent = 'Bozza salvata in un’altra scheda\n'
        + conflict.text
      show('Conflitto. Copia la tua nota prima di rileggere.', true)
      return
    }
    db?.close()
    db = null
    const reason = simulateError ? 'Errore simulato.' : 'Scrittura fallita.'
    show(reason + ' Modifiche in memoria. Tieni aperta la pagina.', true)
  }
}

get('retry').onclick = () => {
  if (!current) return load(selected)
  if (conflict) {
    if (!confirm('Scartare la tua nota non salvata e rileggere?')) return
    conflict = null
    pending = failed = false
    return load(selected)
  }
  failed = false
  save()
}

simulate.onclick = () => {
  simulateNext = !simulateNext
  show(simulateNext ? 'La prossima scrittura fallirà per prova.'
    : 'Simulazione annullata')
}

editor.oninput = () => {
  pending = true
  save()
}
for (const button of buttons) {
  button.onclick = () => {
    if (button !== selected) load(button)
  }
}
window.addEventListener('beforeunload', event => {
  if (!pending) return
  event.preventDefault()
  event.returnValue = true
})

// L'anteprima non tocca l'editor. Solo il commit sostituisce la nota.
backups({
  lock() {
    busy = true
    editor.disabled = true
    get('tools').disabled = true
    return { ...current, db }
  },
  unlock() {
    busy = false
    editor.disabled = false
    ready()
  },
  async commit(change) {
    const simulate = change.restore && simulateNext
    if (simulate) simulateNext = false
    const result = await access(db, current.id, {
      ...change, rev: current.rev, simulate
    })
    if (result.conflict) throw new Error('conflict')
    current = result
    editor.value = current.text
  }
})
load(selected)
