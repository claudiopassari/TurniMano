import { catalog, key, entity, addEntity } from '../database/registry.js'
import { escape as esc } from './common.js'

const get = id => document.getElementById(id)
const geo = ['region', 'province', 'city']

export function search() {
  return `<label for="query">Cerca per nome o codice</label>
    <div class="entityField">
      <input id="query" type="search" role="combobox" autocomplete="off"
        aria-autocomplete="list" aria-expanded="false" aria-controls="entities"
        placeholder="Es. Gaetano Pini CTO" required>
      <span id="fullName" aria-hidden="true"></span>
    </div>
    <div id="entities" role="listbox" aria-label="Enti trovati" hidden></div>
    <small id="chosen" role="status"></small>
    <details id="manual"><summary>Non trovi l’ente? Aggiungilo</summary>
      <label>Denominazione dell’ente
        <input id="missing" maxlength="160"></label>
      <details><summary>Dati geografici facoltativi</summary>
        <label>Regione<input id="region" maxlength="80"></label>
        <div class="pair">
          <label>Provincia<input id="province" maxlength="80"></label>
          <label>Comune<input id="city" maxlength="80"></label>
        </div>
      </details>
      <button id="request" type="button">Aggiungi e seleziona</button>
      <p id="outcome" role="status"></p>
    </details>`
}

function info(e) {
  const code = e.local ? 'Locale' : 'IPA ' + e.id
  return [e.city || e.province, code].filter(Boolean).join(' · ')
}

// Scrivere restringe la ricerca. Solo un gesto esplicito conferma l'ente.
export function setupSearch(change) {
  const input = get('query')
  const list = get('entities')
  const hint = get('chosen')
  let index = -1
  let matches = []

  function close() {
    list.hidden = true
    input.setAttribute('aria-expanded', 'false')
    input.removeAttribute('aria-activedescendant')
    index = -1
  }

  function choose(id, notify = true) {
    const e = entity(id)
    if (!e) return
    close()
    input.dataset.id = id
    input.value = e.name
    change(id)
    get('manual').open = false
    hint.textContent = '✓ Ente selezionato · ' + info(e)
    // A campo chiuso il testo completo va a capo anche su telefono.
    get('fullName').textContent = e.name
    if (notify) {
      input.dispatchEvent(new Event('change', { bubbles: true }))
      const name = get('name')
      if (name && name.offsetWidth && !name.value) name.focus()
      else get('save').focus()
    }
  }

  function filter() {
    close()
    const words = input.value.split(/\s+/).map(key).filter(Boolean)
    if (!words.length) {
      hint.textContent = 'Digita il nome e scegli un risultato.'
      return
    }
    matches = catalog.filter(e => {
      const text = key([e.name, e.id, e.tax, e.city, e.province].join(' '))
      return words.every(w => text.includes(w))
    })
    hint.textContent = matches.length
      ? 'Seleziona un ente dall’elenco.'
      : 'Nessun ente trovato. Prova con meno parole o aggiungilo.'
    list.innerHTML = matches.map((e, i) => `
      <div role="option" id="entity-${i}" data-id="${esc(e.id)}"
        aria-selected="false">${esc(e.name)}<small>${esc(info(e))}</small>
      </div>`).join('')
    list.hidden = !matches.length
    input.setAttribute('aria-expanded', String(!list.hidden))
    list.scrollTop = 0
  }

  input.oninput = () => {
    input.dataset.id = ''
    get('fullName').textContent = ''
    change('')
    filter()
  }
  input.onfocus = () => {
    if (input.dataset.id) input.select()
    else if (input.value) filter()
  }
  input.onblur = () => {
    close()
    if (!input.dataset.id && matches.length && input.value) {
      hint.textContent = 'Tocca il campo per scegliere un ente.'
    }
  }
  list.onmousedown = e => e.preventDefault()
  list.onclick = event => {
    const node = event.target.closest('[role=option]')
    if (node) choose(node.dataset.id)
  }
  input.onkeydown = event => {
    if (event.isComposing) return
    const k = event.key
    if (k === 'Escape' && !list.hidden) {
      event.preventDefault()
      close()
    }
    if (k === 'Enter' && !list.hidden) {
      event.preventDefault()
      if (index >= 0) choose(matches[index].id)
    }
    if (!['ArrowDown', 'ArrowUp'].includes(k)) return
    event.preventDefault()
    if (list.hidden) filter()
    if (list.hidden) return
    const nodes = list.children
    if (index >= 0) nodes[index].setAttribute('aria-selected', 'false')
    const n = matches.length
    index = k === 'ArrowDown' ? (index + 1) % n : (index <= 0 ? n : index) - 1
    nodes[index].setAttribute('aria-selected', 'true')
    input.setAttribute('aria-activedescendant', nodes[index].id)
    nodes[index].scrollIntoView({ block: 'nearest' })
  }

  get('request').onclick = async () => {
    const button = get('request')
    button.disabled = true
    try {
      const data = Object.fromEntries(geo.map(k => [k, get(k).value.trim()]))
      const id = await addEntity(get('missing').value.trim(), data)
      if (input.isConnected) choose(id)
    } catch (error) {
      if (input.isConnected) get('outcome').textContent = error.message
    } finally { button.disabled = false }
  }
  return choose
}
