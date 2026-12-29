import { draftFor } from '../database/form-draft.js'
import {
  registry, catalog, entity, key, addEntity, today, saveUnit
} from '../database/registry.js'
import { link, escape as esc } from './common.js'

const get = id => document.getElementById(id)
const geo = ['region', 'province', 'city']

function search() {
  return `<label>Cerca per nome o codice
    <input id="query" type="search" placeholder="Es. Pini o codice IPA">
    </label>
    <label id="count" for="entities"></label>
    <select id="entities" required></select>
    <p id="chosen" aria-live="polite"></p>
    <details><summary>Non trovi l’ente? Aggiungilo</summary>
      <p>Potrai riutilizzarlo negli altri reparti su questo dispositivo.</p>
      <label>Denominazione dell’ente
        <input id="missing" maxlength="160"></label>
      <small>Dati geografici facoltativi</small>
      <label>Regione<input id="region" maxlength="80"></label>
      <div class="pair">
        <label>Provincia<input id="province" maxlength="80"></label>
        <label>Comune<input id="city" maxlength="80"></label>
      </div>
      <button id="request" type="button">Aggiungi e seleziona</button>
      <p id="outcome" role="status"></p>
    </details>`
}

export function form(item) {
  const back = item ? item.id + '/oggi' : 'reparti'
  return link(back, item ? 'Dashboard' : 'I miei reparti', 'arrow-left') + `
    <h1>${item ? 'Modifica reparto' : 'Crea reparto'}</h1>
    <p>Demo locale · Usa solo dati di prova.</p>
    <form id="unit" novalidate>
      <div id="steps" class="steps" hidden></div>
      <section><h2 tabindex="-1">A quale ente appartiene il reparto?</h2>
      ${item ? esc(entity(item.entity).name) : search()}</section>
      <section><h2 tabindex="-1">In quali presidi opera?</h2>
        <p>Seleziona le sedi dell’ente o scrivine di nuove.
          Le date riguardano il reparto.</p>
        <div id="choices"></div><datalist id="known"></datalist>
        <div id="periods"></div>
        <button type="button" class="light" id="add">+ Aggiungi sede o periodo</button>
      </section>
      <section><h2 tabindex="-1">Come si chiama il reparto?</h2>
        <label>Nome del reparto<input id="name" required maxlength="110"
          value="${esc(item?.name || '')}" placeholder="Es. Chirurgia della Mano"></label>
        <label>Acronimo (facoltativo)<input id="code" maxlength="18"
          value="${esc(item?.code || '')}"></label>
      </section>
      <section><h2 tabindex="-1">Qual è il tuo ruolo nella gestione?</h2>
        <label>Ruolo<select id="role" required>
          <option value="">Dichiara il tuo ruolo</option>
          <option>Responsabile</option>
          <option value="Amministratore">Amministratore delegato</option>
        </select></label>
        <div id="review"></div>
      </section>
      <small id="draftInfo"></small><p role="alert" id="error"></p>
      <div class="line">${link(back, 'Annulla')}
        <button type="button" id="previous" class="light" hidden>Indietro</button>
        <button id="save">Salva modifiche</button>
      </div>
    </form>`
}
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
  get('known').innerHTML = names.map(n => `<option>${esc(n)}</option>`).join('')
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
  const select = get('entities')

  function filter() {
    const words = get('query').value.split(/\s+/).map(key)
    const matches = catalog.filter(e => {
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
  get('query').oninput = filter
  get('request').onclick = async () => {
    const button = get('request')
    button.disabled = true
    try {
      const details = Object.fromEntries(geo.map(k => [k, get(k).value.trim()]))
      const id = await addEntity(get('missing').value.trim(), details)
      if (!select.isConnected) return
      get('query').value = ''
      filter()
      select.value = id
      select.onchange()
      select.dispatchEvent(new Event('input', { bubbles: true }))
      get('outcome').textContent = 'Ente salvato in locale e selezionato.'
      get('save').focus()
    } catch (error) {
      if (select.isConnected) get('outcome').textContent = error.message
    } finally {
      button.disabled = false
    }
  }
  siteOptions('')
  filter()
}

function values(item) {
  return {
    entity: item?.entity || get('entities').value,
    periods: readPeriods(),
    name: get('name').value.trim(),
    code: get('code').value.trim(),
    role: get('role').value,
    step: Number(get('unit').dataset.step || 0)
  }
}

// Ogni passaggio usa gli stessi campi della modifica completa.
function show(step, focus = true) {
  const form = get('unit')
  form.dataset.step = step
  const titles = ['Ente', 'Presidi', 'Reparto', 'Ruolo']
  get('steps').hidden = false
  get('steps').innerHTML = titles.map((title, i) =>
    `<span ${i === step ? 'aria-current="step"' : ''}>${i+1} · ${title}</span>`
  ).join('')
  form.querySelectorAll('section').forEach((section, i) => {
    section.hidden = i !== step
    if (i === step && focus) section.querySelector('h2').focus()
  })
  get('previous').hidden = step === 0
  get('save').textContent = step === 3 ? 'Crea reparto' : 'Avanti'
  get('error').textContent = ''
  if (step === 3) {
    const data = values()
    const names = data.periods.map(p => p.name).join(' · ')
    get('review').innerHTML = `<div class="summary">
      <strong>${esc(data.name)}</strong>
      <small>${esc(entity(data.entity).name)} · ${esc(names)}</small></div>`
  }
  if (focus) form.dispatchEvent(new Event('input'))
}

function validate(item, step) {
  const form = get('unit')
  const visible = form.querySelectorAll('section:not([hidden])')
  for (const section of visible) {
    const invalid = section.querySelector('input:invalid, select:invalid')
    if (invalid) {
      invalid.reportValidity()
      return false
    }
  }
  const input = values(item)
  if (item || step === 1) {
    if (!input.periods.length) throw Error('Aggiungi almeno una sede.')
    for (const [i, p] of input.periods.entries()) {
      if (!key(p.name) || (p.end && p.end < p.start)) {
        throw Error('Controlla nome e date della sede.')
      }
      const conflict = input.periods.slice(0, i).some(q =>
        key(q.name) === key(p.name) && (!p.end || q.start <= p.end)
        && (!q.end || p.start <= q.end))
      if (conflict) throw Error('Periodi sovrapposti per ' + p.name)
    }
  }
  if (!item && step === 2 && !key(input.name)) {
    throw Error('Indica il nome del reparto.')
  }
  return true
}

export function bindForm(item) {
  const form = get('unit')
  if (item) {
    siteOptions(item.entity)
    get('periods').replaceChildren()
    for (const p of item.periods) {
      const site = registry.sites.find(s => s.id === p.site)
      addPeriod(site.name, p.start, p.end, true)
    }
    get('role').value = item.role
  } else setupSearch()
  const draft = draftFor(item)
  trackDraft(item, draft)
  if (!item) {
    const step = Number(form.dataset.step || 0)
    show(entity(get('entities').value) ? step : 0, false)
    get('previous').onclick = () => show(Number(form.dataset.step) - 1)
  }
  get('add').onclick = () => {
    addPeriod()
    form.dispatchEvent(new Event('input'))
    get('periods').lastElementChild.querySelector('input').focus()
  }
  form.onsubmit = async event => {
    event.preventDefault()
    const save = get('save')
    if (save.disabled) return
    const step = Number(form.dataset.step)
    try {
      if (!validate(item, step)) return
      if (!item && step < 3) return show(step + 1)
      save.disabled = true
      get('previous').disabled = true
      const id = await saveUnit(values(item), item?.id)
      try { draft.clear() } catch { /* Il reparto è già salvato. */ }
      if (save.isConnected) location.replace('#' + id + '/oggi')
    } catch (error) {
      if (!save.isConnected) return
      save.disabled = false
      get('previous').disabled = false
      get('error').textContent = error.message
    }
  }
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
    get('unit').dataset.step = data.step || 0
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
