import { unit } from '../database/registry.js'
import { fullName, savePeople } from '../database/people.js'
import { previewNames, readNames } from '../database/roster.js'
import { escape as esc, icon } from './common.js'

export function entry() {
  return `<form id="quick" autocomplete="off">
    <div class="columns">
      <input name="surname" placeholder="Cognome" aria-label="Cognome"
        required maxlength="80" enterkeyhint="next" aria-describedby="hint">
      <input name="given" placeholder="Nome" aria-label="Nome"
        required maxlength="80" enterkeyhint="done">
      <button aria-label="Aggiungi persona" title="Aggiungi persona">
        ${icon('plus')}</button>
    </div>
    <small id="hint">Puoi incollare due colonne da Excel.</small>
    <div id="entryError" role="alert"></div>
  </form>
  <dialog id="reviewNames" aria-labelledby="pasteTitle">
    <h2 id="pasteTitle">Verifica i nominativi</h2>
    <small>Cognome · Nome</small>
    <div id="candidates"></div>
    <div id="pasteError" role="alert"></div>
    <div class="line">
      <button type="button" class="light">Annulla</button>
      <button type="button" id="acceptNames">Aggiungi</button>
    </div>
  </dialog>`
}

function candidate({ person, match, error }, i) {
  const reason = error || (match
    ? 'Omonimo · seleziona solo se è un’altra persona.' : '')
  const state = error ? 'disabled' : match ? '' : 'checked'
  return `<label class="tick importRow">
    <input type="checkbox" value="${i}" ${state}>
    <span>${esc(person.last)} · ${esc(person.first)}
      ${reason ? `<small>${esc(reason)}</small>` : ''}
    </span></label>`
}

export function bindEntry(root, id, refresh) {
  const form = root.querySelector('#quick')
  const last = form.elements.surname
  const first = form.elements.given
  const error = form.querySelector('#entryError')
  const review = root.querySelector('#reviewNames')
  const accept = review.querySelector('#acceptNames')
  const list = review.querySelector('#candidates')
  const cancel = review.querySelector('.light')
  const issue = review.querySelector('#pasteError')
  let pending = []
  let busy = false

  const selected = () => Array.from(list.querySelectorAll('input:checked'),
    input => pending[Number(input.value)])
  function count() {
    const n = selected().length
    accept.disabled = !n
    accept.textContent = 'Aggiungi ' + n
  }
  list.onchange = count
  cancel.onclick = () => review.close()
  review.oncancel = e => { if (busy) e.preventDefault() }

  function preview(rows) {
    pending = rows
    issue.textContent = ''
    error.textContent = ''
    list.innerHTML = rows.map(candidate).join('')
    count()
    review.showModal()
    list.scrollTop = 0
  }

  async function commit(rows) {
    if (busy || !rows.length) return
    busy = true
    issue.textContent = error.textContent = ''
    last.readOnly = first.readOnly = true
    form.querySelector('button').disabled = cancel.disabled = true
    list.inert = true
    accept.disabled = true
    try {
      await savePeople(id, rows.map(({ person, match }) => ({
        person, confirmed: Boolean(match)
      })))
    } catch (problem) {
      const target = review.open ? issue : error
      target.textContent = problem.message
      return
    } finally {
      busy = false
      last.readOnly = first.readOnly = false
      form.querySelector('button').disabled = cancel.disabled = false
      list.inert = false
      count()
    }
    if (!form.isConnected) return
    if (review.open) review.close()
    form.reset()
    refresh(rows.length === 1 ? 'Aggiunto · ' + fullName(rows[0].person)
      : rows.length + ' persone aggiunte')
    last.focus()
  }
  accept.onclick = () => commit(selected())
  last.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault()
      first.focus()
    }
  }
  form.oninput = () => { error.textContent = '' }
  form.onsubmit = e => {
    e.preventDefault()
    const rows = previewNames(unit(id), [{ first: first.value, last: last.value }])
    if (rows[0].error) error.textContent = rows[0].error
    else if (rows[0].match) preview(rows)
    else commit(rows)
  }

  // La lettura avviene solo su un gesto di incolla dell'utente.
  form.onpaste = event => {
    const text = event.clipboardData?.getData('text/plain') || ''
    if (!text.includes('\t') && !text.trim().includes('\n')) return
    event.preventDefault()
    if (busy) return
    try {
      preview(previewNames(unit(id), readNames(text)))
    } catch (problem) {
      error.textContent = problem.message
    }
  }
}
