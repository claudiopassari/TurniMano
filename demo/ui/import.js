import { checkQualification } from '../database/qualifications.js'
import { key, today } from '../database/registry.js'
import {
  clean, staff, validatePerson, savePeople, uniqueCode, sameName, fullName
} from '../database/people.js'
import { escape as esc } from './common.js'
import { actions, onSave } from './fields.js'

const headers = [
  'Nome', 'Cognome', 'Qualifica', 'Sigla', 'Matricola',
  'Email', 'Ore settimanali', 'Titolo', 'Telefono'
]

export function importForm(unit) {
  return `<form id="excel"><section>
    <h2>Importa personale da Excel</h2>
    <p>Usa dati di prova. Il file viene letto in questo browser.
      Nel primo foglio inserisci le intestazioni nella prima riga.
      Sono obbligatori solo Nome e Cognome.</p>
    <button class="light" id="template" type="button">Scarica modello Excel</button>
    <p>Colonne facoltative: ${headers.slice(2).join(', ')}.
      Le qualifiche nuove vengono aggiunte alla conferma. Le ore individuali
      decorrono da oggi. Per matricole e telefoni usa celle di testo.</p>
    <label>File .xlsx · massimo 2 MB
      <input id="book" type="file" accept=".xlsx"></label>
    <small>Solo nuove schede. Nessuna modifica alle persone già in elenco.</small>
    <p role="status" id="status"></p>
    <p id="newRoles" hidden></p>
    <div id="preview"></div></section>
    ${actions(unit, 'Conferma importazione')}</form>`
}

// Il parser è caricato soltanto su richiesta e terminato dopo la lettura.
function workbook(data) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('../database/workbook.js', import.meta.url))
    const finish = result => {
      clearTimeout(timeout)
      worker.terminate()
      if (result.error) reject(Error(result.error))
      else resolve(result)
    }
    const timeout = setTimeout(() => finish({
      error: 'Tempo di lettura superato. Prova con un file più piccolo.'
    }), 20000)
    worker.onerror = () => finish({ error: 'Lettore Excel non disponibile.' })
    worker.onmessage = event => finish(event.data)
    worker.postMessage(data)
  })
}

async function download() {
  const { buffer } = await workbook({ headers })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  }))
  a.download = 'Personale-TurniMano.xlsx'
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 60000)
}

function parse(unit, rows) {
  const labels = rows[0].cells.map(key)
  const columns = headers.map(h => labels.indexOf(key(h)))
  if (columns[0] < 0 || columns[1] < 0) {
    throw Error('Nella prima riga servono le colonne Nome e Cognome.')
  }
  if (columns.some(i => i >= 0 && labels.lastIndexOf(labels[i]) !== i)) {
    throw Error('Verifica le intestazioni duplicate.')
  }
  if (rows.length === 1) throw Error('Nessuna persona da importare.')
  const others = [...staff(unit)]
  return rows.slice(1).map(({ cells, n }) => {
    const data = columns.map(i => clean(cells[i] || ''))
    const [first, last, role, code, serial, email, weekly, title, phone] = data
    const person = {
      first, last, serial, title, phone, profile: 0,
      email: email.toLowerCase(), code: code || uniqueCode(first, last, others),
      start: '', end: '', rules: [], terms: []
    }
    if (weekly) person.terms.push({
      hours: weekly.replace(',', '.'), start: today(), end: '',
      mode: 'Come il reparto', sites: {}, days: []
    })
    const match = others.find(p => sameName(p, person))
    const result = { n, person, match, role }
    try {
      person.profile = checkQualification(unit, role)
      if (phone.length > 40 || title.length > 30) {
        throw Error('Telefono o titolo troppo lungo.')
      }
      validatePerson(unit, person, others, true)
      others.push(person)
    } catch (error) {
      result.error = error.message
    }
    return result
  })
}

function card({ n, person, role, error, match }) {
  const text = error || (match
    ? 'Omonimo di ' + match.code + ' · Seleziona solo se è un’altra persona.'
    : 'Nuova scheda')
  const summary = [person.code, role, person.serial, person.email,
    person.terms[0]?.hours].filter(Boolean).join(' · ')
  const state = error ? 'disabled' : match ? '' : 'checked'
  return `<label class="tick importRow">
    <input type="checkbox" value="${n}" ${state}>
    <span>${n} · ${esc(fullName(person))}
      <small>${esc(summary)}</small><small>${esc(text)}</small>
    </span></label>`
}

export function bindImport(form, unit) {
  const status = form.querySelector('#status')
  const newRoles = form.querySelector('#newRoles')
  const preview = form.querySelector('#preview')
  const file = form.querySelector('#book')
  const submit = form.querySelector('#submit')
  let rows = []
  function selected() {
    const checked = preview.querySelectorAll('input:checked')
    const numbers = new Set(Array.from(checked, el => Number(el.value)))
    return rows.filter(r => !r.error && numbers.has(r.n))
  }
  function count() {
    const chosen = selected()
    const n = chosen.length
    const names = new Map()
    for (const { role, person } of chosen) {
      if (role && !person.profile && !names.has(key(role))) {
        names.set(key(role), role)
      }
    }
    newRoles.hidden = !names.size
    newRoles.textContent = 'Qualifiche da aggiungere · ' +
      [...names.values()].join(', ')
    const errors = rows.filter(r => r.error).length
    status.textContent = `Selezione ${n} su ${rows.length} · Errori ${errors}`
    submit.disabled = !n
  }
  submit.disabled = true
  preview.onchange = count
  form.querySelector('#template').onclick = async () => {
    try { await download() } catch (error) { status.textContent = error.message }
  }
  file.onchange = async () => {
    const book = file.files[0]
    rows = []
    preview.replaceChildren()
    newRoles.hidden = true
    form.querySelector('#error').textContent = ''
    submit.disabled = true
    if (!book) return
    file.disabled = true
    status.textContent = 'Lettura del primo foglio…'
    try {
      if (!/\.xlsx$/i.test(book.name) || book.size > 2000000) {
        throw Error('Scegli un file .xlsx entro 2 MB.')
      }
      const result = await workbook(await book.arrayBuffer())
      rows = parse(unit, result.rows)
      preview.innerHTML = rows.map(card).join('')
      count()
    } catch (error) {
      status.textContent = error.message
    } finally { file.disabled = false }
  }
  onSave(form, unit, () => {
    const entries = selected().map(r => ({
      person: r.person, confirmed: Boolean(r.match), qualification: r.role
    }))
    if (!entries.length) throw Error('Seleziona almeno una scheda.')
    return savePeople(unit.id, entries)
  })
}
