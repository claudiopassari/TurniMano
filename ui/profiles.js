import { key, saveProfiles } from '../database/registry.js'
import { escape as esc, link } from './common.js'

const defaults = [
  'Dirigente medico', 'Medico specializzando', 'Infermiere',
  'Coordinatore infermieristico', 'OSS', 'Fisioterapista'
]

function field({ id, name, active }, saved = false) {
  return `<div class="profession" data-id="${id}" data-saved="${saved}">
    <input type="checkbox" aria-label="Attiva qualifica ${id}"
      ${active ? 'checked' : ''}>
    <input type="text" aria-label="Nome qualifica ${id}"
      maxlength="80" value="${esc(name)}" placeholder="Altra qualifica">
  </div>`
}

export function profiles(item) {
  const saved = item.profiles || []
  const choices = defaults.map((name, i) => ({ id: i + 1, name }))
    .filter(p => !saved.some(s => s.id === p.id || key(s.name) === key(p.name)))
  return `<div class="label">Configurazione · 1 di 6</div>
    <h1>Qualifiche</h1>
    <form id="profiles"><section>
      <h2>Quali figure professionali lavorano nel reparto?</h2>
      <p>Spunta le qualifiche attive. Puoi cambiare i nomi o togliere
        la spunta per disattivare una qualifica mantenendo lo storico.</p>
      <div id="professions">
        ${saved.map(p => field(p, true)).join('')}
        ${choices.map(p => field(p)).join('')}
      </div>
      <button type="button" class="light" id="custom">+ Altra qualifica</button>
      <p id="error" role="alert"></p>
      <div class="line">${link(item.id + '/oggi', 'Annulla')}
        <button id="confirm">Salva qualifiche</button>
      </div>
    </section></form>
    ${link(item.id + '/personale', 'Vai al personale', 'arrow-right')}`
}

export function bindProfiles(item) {
  const form = document.querySelector('#profiles')
  const list = form.querySelector('#professions')
  let next = Math.max(defaults.length, ...(item.profiles || []).map(p => p.id))
  form.querySelector('#custom').onclick = () => {
    list.insertAdjacentHTML('beforeend', field({
      id: ++next, name: '', active: true
    }))
    list.lastElementChild.lastElementChild.focus()
  }
  // Una nuova voce modificata viene selezionata automaticamente.
  list.oninput = ({ target }) => {
    const row = target.parentElement
    if (target.type === 'text' && row.dataset.saved === 'false') {
      row.firstElementChild.checked = true
    }
  }
  form.onsubmit = async event => {
    event.preventDefault()
    const button = form.querySelector('#confirm')
    if (button.disabled) return
    const rows = Array.from(list.children, row => ({
      id: Number(row.dataset.id),
      saved: row.dataset.saved === 'true',
      active: row.firstElementChild.checked,
      name: row.lastElementChild.value.trim()
    }))
    button.disabled = true
    try {
      await saveProfiles(item.id, rows)
      if (form.isConnected) location.replace('#' + item.id + '/oggi')
    } catch (error) {
      form.querySelector('#error').textContent = error.message
      button.disabled = false
    }
  }
}
