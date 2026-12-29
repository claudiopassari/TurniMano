import { draftFor } from '../database/form-draft.js'
import {
  registry, catalog, entity, key, addEntity, today, saveUnit
} from '../database/registry.js'
import { link, escape as esc } from './common.js'

const options = values => Array.from(new Set(values.filter(Boolean))).sort()
  .map(value => `<option>${esc(value)}</option>`).join('')

function search() {
  return `<label>Cerca ente
    <input id="query" type="search" placeholder="Nome, comune, codice IPA o fiscale">
    </label><div class="pair">
    <label>Regione<select id="region"><option value="">Tutte</option>
    ${options(catalog.map(e => e.region))}</select></label>
    <label>Provincia<select id="province"></select></label></div>
    <label id="count" for="entities"></label>
    <select id="entities" required></select>
    <p id="chosen" aria-live="polite"></p>
    <details><summary>Ente assente?</summary>
    <p>Aggiungi un ente solo su questo dispositivo. Potrai riutilizzarlo.</p>
    <label>Denominazione dell’ente<input id="missing" maxlength="160"></label>
    <button id="request" type="button">Aggiungi e seleziona</button>
    <p id="outcome" role="status">${registry.requests.map(esc).join(' · ')}</p>
    </details>`
}

function configOptions() {
  const sources = registry.units.map(u =>
    `<option value="${u.id}">Copia da ${esc(u.name)} · ${esc(entity(u.entity).id)}</option>`)
  return `<label>Configurazione iniziale<select id="config">
    <option value="empty">Parti da zero</option>
    <option value="clinic">Modello ambulatoriale</option>
    ${sources.join('')}</select></label>
    <small>Solo impostazioni di partenza. Personale, sedi e turni esclusi.</small>`
}

export function form(item) {
  const back = item ? item.id + '/oggi' : 'reparti'
  return link(back, item ? 'Dashboard' : 'I miei reparti', 'arrow-left') + `
    <h1>${item ? 'Modifica reparto' : 'Crea reparto'}</h1>
    <p>Passaggio 1 di 7 · Demo locale. Usa solo dati di prova.</p>
    <form id="unit">
      <section><h2>Ente sanitario</h2>
      ${item ? esc(entity(item.entity).name) : search()}</section>
      <section><h2>Presidi operativi</h2>
        <p>Indica solo le sedi del reparto. Le date riguardano questa unità.</p>
        <div id="choices"></div><datalist id="known"></datalist>
        <div id="periods"></div>
        <button type="button" class="light" id="add">+ Aggiungi sede o periodo</button>
      </section>
      <section><h2>Unità operativa</h2>
        <label>Nome del reparto<input id="name" required maxlength="110"
          value="${esc(item?.name || '')}" placeholder="Es. Chirurgia della Mano"></label>
        <label>Acronimo (facoltativo)<input id="code" maxlength="18"
          value="${esc(item?.code || '')}"></label>
        <label>In quale ruolo operi?<select id="role" required>
          <option value="">Dichiara il tuo ruolo</option>
          ${options(['Responsabile', 'Amministratore'])}
        </select></label>
        ${item ? '' : configOptions()}
      </section>
      <small id="draftInfo"></small><p role="alert" id="error"></p>
      <div class="line">${link(back, 'Annulla')}
      <button id="save">${item ? 'Salva modifiche' : 'Crea reparto'}</button>
      </div>
    </form>`
}

const get = id => document.getElementById(id)

function addPeriod(name = '', start = today(), end = '', saved = false) {
  const group = document.createElement('fieldset')
  const fixed = saved ? 'readonly' : ''
  group.innerHTML = `<label>Presidio
      <input required maxlength="90" list="known" placeholder="Scegli o scrivi il nome"
        value="${esc(name)}" ${fixed}></label>
    <div class="pair">
      <label>Dal<input type="date" required value="${esc(start)}" ${fixed}></label>
      <label>Al (facoltativo)<input type="date" value="${esc(end)}"></label>
    </div>`
  if (!saved) {
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.className = 'light'
    remove.textContent = 'Rimuovi'
    remove.onclick = () => {
      group.remove()
      get('unit').dispatchEvent(new Event('input'))
    }
    group.append(remove)
  }
  get('periods').append(group)
}

function siteOptions(id) {
  const names = registry.sites.filter(s => s.entity === id).map(s => s.name)
  get('known').innerHTML = options(names)
  const choices = get('choices')
  choices.replaceChildren()
  for (const name of names) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'light'
    button.textContent = '+ ' + name
    button.onclick = () => {
      const free = Array.from(get('periods').querySelectorAll('[list]'))
        .find(input => !input.value.trim())
      if (free) free.value = name
      else addPeriod(name)
      get('unit').dispatchEvent(new Event('input'))
    }
    choices.append(button)
  }
  get('periods').replaceChildren()
  if (id) addPeriod()
  get('add').disabled = !id
}

function setupSearch() {
  const region = get('region')
  const province = get('province')
  const select = get('entities')

  function filter() {
    const words = get('query').value.split(/\s+/).map(key)
    const matches = catalog.filter(e => {
      if (region.value && e.region !== region.value) return false
      if (province.value && e.province !== province.value) return false
      const text = key([e.name, e.id, e.tax, e.city, e.province].join(' '))
      return words.every(w => text.includes(w))
    })
    get('count').textContent = matches.length === 1 ? 'Ente · 1 risultato'
      : 'Ente · ' + matches.length + ' risultati'
    select.replaceChildren(new Option('Seleziona un ente', ''))
    for (const e of matches) select.add(new Option(e.name, e.id))
    if (matches.length === 1) select.selectedIndex = 1
    select.onchange()
  }

  const pending = new Map()
  let previous = ''
  select.onchange = () => {
    const e = entity(select.value)
    if (previous !== select.value) {
      // Evita di attribuire per errore un presidio a un altro ente.
      if (previous) pending.set(previous, readPeriods())
      siteOptions(select.value)
      if (pending.has(select.value)) {
        get('periods').replaceChildren()
        for (const p of pending.get(select.value)) addPeriod(p.name, p.start, p.end)
      }
      previous = select.value
    }
    get('chosen').textContent = e
      ? e.name + (e.local ? ' · Locale' : ' · ' + e.province + ' · IPA ' + e.id)
      : 'Seleziona un ente per aggiungere i presidi.'
  }
  region.onchange = () => {
    const rows = catalog.filter(e => !region.value || e.region === region.value)
    province.innerHTML = '<option value="">Tutte</option>'
      + options(rows.map(e => e.province))
    filter()
  }
  get('query').oninput = province.onchange = filter
  get('request').onclick = async () => {
    try {
      const id = await addEntity(get('missing').value.trim())
      if (!select.isConnected) return
      region.value = ''
      get('query').value = ''
      region.onchange()
      select.value = id
      select.onchange()
      select.dispatchEvent(new Event('input', { bubbles: true }))
      get('outcome').textContent = 'Ente salvato in locale e selezionato.'
    } catch (error) {
      get('outcome').textContent = error.message
    }
  }
  siteOptions('')
  region.onchange()
}

// Una copia indipendente delle impostazioni, senza collegamenti al personale.
function config() {
  const source = get('config').value
  if (source === 'clinic') {
    return { activity: 'Ambulatorio', hours: '08:00 – 14:00', minimum: 1 }
  }
  const original = registry.units.find(u => u.id === Number(source))
  return original ? { ...original.config } : {}
}

function readPeriods() {
  return Array.from(get('periods').children, group => {
    const [name, start, end] = group.querySelectorAll('input')
    return { name: name.value.trim(), start: start.value, end: end.value }
  })
}

function restore(data, item) {
  if (!item) {
    get('entities').value = data.entity
    get('entities').onchange()
    get('config').value = data.config
  }
  for (const field of ['role', 'name', 'code']) get(field).value = data[field]
  get('periods').replaceChildren()
  data.periods.forEach((p, index) => {
    addPeriod(p.name, p.start, p.end, index < (item?.periods.length || 0))
  })
}

function trackDraft(item, draft) {
  const info = get('draftInfo')
  const warning = 'Bozza non disponibile. Salva prima di uscire.'
  try {
    const data = draft.load()
    if (data) {
      restore(data, item)
      info.textContent = 'Bozza ripresa in questa scheda.'
    }
  } catch {
    info.textContent = warning
  }
  function save() {
    try {
      draft.save(values(item))
      info.textContent = 'Bozza temporanea in questa scheda. Conferma per conservarla.'
    } catch {
      info.textContent = warning
    }
  }
  get('unit').oninput = get('unit').onchange = save
  get('unit').querySelector('.line a').onclick = () => {
    try { draft.clear() } catch { info.textContent = warning }
  }
}

function values(item) {
  return {
    entity: item?.entity || get('entities').value,
    periods: readPeriods(),
    name: get('name').value.trim(),
    code: get('code').value.trim(),
    role: get('role').value,
    config: item ? '' : get('config').value
  }
}

export function bindForm(item) {
  if (item) {
    siteOptions(item.entity)
    get('periods').replaceChildren()
    for (const period of item.periods) {
      const site = registry.sites.find(s => s.id === period.site)
      addPeriod(site.name, period.start, period.end, true)
    }
    get('role').value = item.role
  } else setupSearch()
  const draft = draftFor(item)
  trackDraft(item, draft)
  get('add').onclick = () => {
    addPeriod()
    get('unit').dispatchEvent(new Event('input'))
    get('periods').lastElementChild.querySelector('input').focus()
  }
  get('unit').onsubmit = async event => {
    event.preventDefault()
    const save = get('save')
    if (save.disabled) return
    save.disabled = true
    try {
      const input = values(item)
      input.config = item ? item.config : config()
      const id = await saveUnit(input, item?.id)
      try { draft.clear() } catch { /* Il reparto è già salvato. */ }
      if (save.isConnected) location.replace('#' + id + '/oggi')
    } catch (error) {
      save.disabled = false
      if (save.isConnected) get('error').textContent = error.message
    }
  }
}
