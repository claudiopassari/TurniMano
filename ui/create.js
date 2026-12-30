import { account } from '../database/account.js'
import { draftFor } from '../database/form-draft.js'
import {
  registry, entity, key, today, saveUnit
} from '../database/registry.js'
import { link, escape as esc } from './common.js'
import { search, setupSearch } from './entity-search.js'

const get = id => document.getElementById(id)

function setRole(role) {
  for (const input of document.querySelectorAll('[name=role]')) {
    input.checked = input.value === role
  }
}

export function form(item) {
  const back = item ? item.id + '/oggi' : 'reparti'
  return link(back, item ? 'Personale' : 'I miei reparti', 'arrow-left') + `
    <h1>${item ? 'Modifica reparto' : 'Crea reparto'}</h1>
    <p>Demo locale · Usa solo dati di prova.</p>
    <form id="unit" novalidate data-mode="${item ? 'edit' : 'new'}">
      <div id="steps" class="steps" hidden></div>
      <section><h2 tabindex="-1">A quale ente appartiene il reparto?</h2>
      ${item ? esc(entity(item.entity).name) : search()}</section>
      <section><h2 tabindex="-1">In quali presidi opera?</h2>
        <p>${item ? 'Indica la fine di un periodo per chiudere una sede.'
          : 'Scrivi il nome o scegli tra le sedi disponibili.'}</p>
        <div id="choices"></div><datalist id="known"></datalist>
        <div id="periods"></div>
        <button type="button" class="light" id="add">
          + Aggiungi ${item ? 'sede o periodo' : 'presidio'}
        </button>
      </section>
      <section><h2 tabindex="-1">Come si chiama il reparto?</h2>
        <label>Nome del reparto<input id="name" required maxlength="110"
          value="${esc(item?.name || '')}" placeholder="Es. Chirurgia della Mano"></label>
        <label>Acronimo (facoltativo)<input id="code" maxlength="18"
          value="${esc(item?.code || '')}"></label>
      </section>
      <section><h2 tabindex="-1">Qual è il tuo ruolo nella gestione?</h2>
        <div id="role" role="radiogroup" aria-label="Ruolo nel reparto">
          <label><input name="role" type="radio" value="Responsabile" required>
            Responsabile del reparto</label>
          <label><input name="role" type="radio" value="Amministratore" required>
            Delegato del reparto</label>
        </div>
        <div id="review"></div>
      </section>
      <small id="draftInfo"></small>
      <p role="alert" id="error"></p>
      <div class="line">${link(back, 'Annulla')}
        <button type="button" id="previous" class="light" hidden>Indietro</button>
        <button id="save">Salva modifiche</button>
      </div>
    </form>`
}
function addPeriod(name = '', start, end = '', saved = false) {
  const group = document.createElement('fieldset')
  const fixed = saved ? 'readonly' : ''
  const edit = get('unit').dataset.mode === 'edit'
  const from = start ?? today()
  // Un presidio iniziale non richiede una data di apertura inventata.
  const dates = edit ? `<div class="pair">
    <label>Dal<input type="date" value="${esc(from)}" ${fixed}
      ${from || !saved ? 'required' : ''}></label>
    <label>Al (facoltativo)<input type="date" value="${esc(end)}"></label>
  </div>` : ''
  group.innerHTML = `<label>Presidio
      <input required maxlength="90" list="known" placeholder="Nome del presidio"
        value="${esc(name)}" ${fixed}></label>${dates}`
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

function bindEntity() {
  const pending = new Map()
  let previous = ''
  return setupSearch(id => {
    if (previous === id) return
    if (previous) pending.set(previous, readPeriods())
    siteOptions(id)
    if (pending.has(id)) {
      get('periods').replaceChildren()
      for (const p of pending.get(id)) addPeriod(p.name)
    }
    previous = id
  })
}

function values(item) {
  return {
    entity: item?.entity || get('query').dataset.id || '',
    periods: readPeriods(),
    name: get('name').value.trim(),
    code: get('code').value.trim(),
    role: get('unit').elements.role.value,
    step: Number(get('unit').dataset.step || 0)
  }
}

// Ogni passaggio usa gli stessi campi della modifica completa.
function show(step, focus = true) {
  const form = get('unit')
  form.dataset.step = step
  const titles = account ? ['Struttura e reparto', 'Presidi'] : ['Ente', 'Presidi', 'Reparto', 'Ruolo']
  get('steps').hidden = false
  get('steps').innerHTML = titles.map((title, i) =>
    `<span ${i === step ? 'aria-current="step"' : ''}>${i+1} · ${title}</span>`
  ).join('')
  form.querySelectorAll('section').forEach((section, i) => {
    const group = account && i === 2 ? 0 : i
    section.hidden = group !== step
    if (i === step && focus) section.querySelector('h2').focus()
  })
  get('previous').hidden = step === 0
  get('save').disabled = step === 0 && !get('query').dataset.id
  get('save').textContent = step === (account ? 1 : 3) ? 'Crea reparto' : 'Avanti'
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
  if (!item && step === 0 && !entity(input.entity)) {
    get('query').focus()
    throw Error('Seleziona un ente tra i risultati per continuare.')
  }
  if (item || step === 1) {
    if (!input.periods.length) throw Error('Aggiungi almeno una sede.')
    for (const [i, p] of input.periods.entries()) {
      if (!key(p.name) || (p.end && p.end < p.start)) {
        throw Error('Controlla nome e date della sede.')
      }
      const conflict = input.periods.slice(0, i).some(q =>
        key(q.name) === key(p.name) && (!p.end || q.start <= p.end)
        && (!q.end || p.start <= q.end))
      if (conflict) throw Error(item ? 'Periodi sovrapposti per ' + p.name
        : 'Presidio già inserito. Rimuovi la riga duplicata.')
    }
  }
  if (!item && step === (account ? 0 : 2) && !key(input.name)) {
    throw Error('Indica il nome del reparto.')
  }
  return true
}

export function bindForm(item) {
  const form = get('unit')
  const choose = item ? null : bindEntity()
  if (item) {
    siteOptions(item.entity)
    get('periods').replaceChildren()
    for (const p of item.periods) {
      const site = registry.sites.find(s => s.id === p.site)
      addPeriod(site.name, p.start, p.end, true)
    }
    setRole(item.role)
  }
  const draft = draftFor(item)
  trackDraft(item, draft, choose)
  if (!item) {
    if (account) {
      setRole('Responsabile')
      get('steps').classList.add('twoSteps')
    }
    const step = Number(form.dataset.step || 0)
    show(entity(get('query').dataset.id || '') ? step : 0, false)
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
      if (!item && step < (account ? 1 : 3)) return show(step + 1)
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
    return {
      name: name.value.trim(), start: start?.value || '', end: end?.value || ''
    }
  })
}

function restore(data, item, choose) {
  if (!item) {
    choose(data.entity, false)
    get('unit').dataset.step = data.step || 0
  }
  setRole(data.role)
  for (const field of ['name', 'code']) get(field).value = data[field]
  get('periods').replaceChildren()
  data.periods.forEach((p, index) => {
    addPeriod(p.name, p.start, p.end, index < (item?.periods.length || 0))
  })
}

function trackDraft(item, draft, choose) {
  const info = get('draftInfo')
  const warning = 'Bozza non disponibile. Salva prima di uscire.'
  try {
    const data = draft.load()
    if (data) {
      restore(data, item, choose)
      info.textContent = 'Bozza ripresa in questa scheda.'
    }
  } catch {
    info.textContent = warning
  }
  function save() {
    if (!item && Number(get('unit').dataset.step) === 0) {
      get('save').disabled = !get('query').dataset.id
    }
    try {
      draft.save(values(item))
      info.textContent = 'Bozza temporanea in questa scheda.'
    } catch {
      info.textContent = warning
    }
  }
  get('unit').oninput = get('unit').onchange = save
  get('unit').querySelector('.line a').onclick = () => {
    try { draft.clear() } catch { info.textContent = warning }
  }
}
