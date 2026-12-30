import { bindTimeline } from './timeline.js'
import { dayNumber } from '../database/agenda.js'
import { editUnit } from '../database/people.js'
import { requestsPage, bindRequests } from './requests.js'
import { today, unit as latestUnit } from '../database/registry.js'
import { dateKey } from './planning.js'
import { doctor } from './role.js'
import { monthGrid } from './month.js'
import { format, escape as esc } from './common.js'

const stages = ['Da programmare', 'Raccolta desiderata', 'Coordinamento',
  'Attesa Direzione', 'Turni ricevuti', 'Riconciliazione',
  'Assegnazioni interne', 'Pubblicato']

function yearCards(unit, selected, year) {
  if (!unit.phases) return ''
  const current = today().slice(0, 7)
  const keys = Array.from({length:12}, (_, i) => year + '-' + String(i+1).padStart(2, '0'))
  const cards = keys.map(key => {
    const n = dayNumber(key + '-01') - dayNumber(today())
    const label = format(n, { month: 'short', year: 'numeric' })
    const step = unit.phases[key] || 0
    const status = step === 7 && key < current ? 'Completato' : stages[step]
    const path = unit.id + '/calendario/' + (key === current ? 0 : n)
    return `<a href="#${path}" data-month-key="${key}"
      ${key === selected ? 'aria-current="true"' : ''}>
      <strong>${label}</strong>
      <progress aria-label="Fase del mese" max="7" value="${step}"></progress>
      <small>${status} · ${step === 7 ? '100%' : step + '/7'}</small></a>`
  })
  return cards.join('')
}

export function monthState(unit, offset, filter) {
  const key = dateKey(offset).slice(0, 7)
  const phase = unit.phases[key] || 1
  const requested = /^fase[1-7]$/.test(filter) ? Number(filter.at(-1)) : phase
  const selected = Math.min(requested, phase)
  const title = phase === 7 && doctor ? 'I miei turni' : stages[phase]
  const steps = stages.slice(1).map((text, index) => {
    const n = index + 1
    const name = n === phase ? title : text
    const attr = `data-step="${n}" title="${name}" aria-label="${n} · ${name}"`
    if (n > phase) return `<button disabled ${attr}>${n}</button>`
    const suffix = n === phase ? '' : '/fase' + n
    return `<a href="#${unit.id}/calendario/${offset}${suffix}" ${attr}
      ${n === selected ? 'aria-current="step"' : ''}>${n}</a>`
  })
  const footer = `<div class="steps83" role="group" aria-label="Fasi del mese">
    ${steps.join('')}</div><strong>Fase ${selected} di 7 · ${selected === phase ? title : stages[selected]}</strong>
    ${selected < phase ? '<small>Storico · Sola lettura</small>' : ''}`
  return { key, phase, selected, footer }
}

export function snapshot(unit, offset, state) {
  const { key, selected, phase, footer } = state
  const me = unit.staff.find(p => p.mine)
  const versions = unit.timeline?.[key] || []
  const version = versions.findLast(v => v.stage === selected)
  const rows = (version?.rows || []).filter(r => !doctor || r.person === me?.id)
  const base = unit.id + '/calendario/'
  const cell = (n, number) => {
    const entries = rows.filter(r => r.day === dateKey(n))
    const risk = entries.some(r => r.alert)
    const badge = risk ? '!' : entries.length || ''
    const label = format(n) + (risk ? ', conflitto' : ', voci ' + entries.length)
    return `<a href="#${base}${n}/fase${selected}" aria-label="${label}"
      ${n === offset ? 'aria-current="date"' : ''}>${number}<span>${badge}</span></a>`
  }
  const grid = monthGrid(offset, n => base + n, cell, '<small>Numero · Voci &nbsp; ! Conflitto</small>', footer)
  const details = rows.filter(r => r.day === dateKey(offset)).map(r =>
    `<p><b>${esc(r.name)}</b> · ${esc(r.text)}${r.alert ? ' · Conflitto' : ''}</p>`)
  const status = selected < phase ? 'Sola lettura' : 'Situazione attuale'
  return `<div class="split dates localMonth">${grid}<section id="archive" data-day="${dateKey(offset)}">
    <h2>${format(offset)}</h2><small>${status}${version?.demo ? ' · Ricostruzione demo' : ''}</small>
    ${details.join('') || '<p>Nessuna voce per questa data.</p>'}

    </section></div>`
}

export function months(unit, offset, state) {
  const selected = state.key
  const current = today().slice(0, 7)
  const phase = unit.phases[selected] || 0
  const options = stages.slice(0, 7).map((text, i) =>
    `<option value="${i}" ${phase === i ? 'selected' : ''}>${i} · ${text}</option>`)
  const controls = !doctor && selected > current && state.selected === state.phase ? `
    <form id="phase" data-period="${selected}">
      <label>Simula fase di ${format(offset, {month:'long', year:'numeric'})}
        <select name="stage">${options.join('')}</select></label>
      <button>Applica</button>
      <small>Solo indicatore demo. Turni e richieste restano invariati.</small>
      <small role="alert"></small>
    </form>` : ''
  return `<dialog id="yearMenu" aria-labelledby="yearLabel" data-key="${selected}">
    <div class="line"><button id="prevYear" aria-label="Anno precedente">‹</button>
    <h2 id="yearLabel"></h2><button id="nextYear" aria-label="Anno successivo">›</button></div>
    <div class="periods"></div><button class="light" id="closeYear">Chiudi</button>
    </dialog>
    ${doctor && state.selected === state.phase ? `<details id="myRequests">
      <summary>Le mie richieste e i saldi</summary><div></div></details>` : ''}
    ${unit.timeline?.[selected]?.length ? `<button id="timeline" class="light"
      data-key="${selected}">Storico di ${format(offset, {month:'long',year:'numeric'})}</button>` : ''}
    ${controls ? '<details><summary>Simula avanzamento</summary>' + controls + '</details>' : ''}`
}

export function bindMonths(main, unit, render) {
  const menu = main.querySelector('#yearMenu')
  if (!menu) return
  const key = menu.dataset.key
  const year = main.querySelector('#yearLabel')
  const show = n => {
    year.textContent = n
    menu.querySelector('.periods').innerHTML = yearCards(unit, key, n)
    menu.querySelector('#prevYear').disabled = n <= 1100
    menu.querySelector('#nextYear').disabled = n >= 2999
  }
  main.querySelector('#chooseMonth').onclick = () => {
    show(Number(key.slice(0,4)))
    menu.showModal()
  }
  menu.querySelector('#prevYear').onclick = () => show(Number(year.textContent) - 1)
  menu.querySelector('#nextYear').onclick = () => show(Number(year.textContent) + 1)
  menu.onclick = e => {
    if (e.target.closest('a, #closeYear')) menu.close()
  }
  const requests = main.querySelector('#myRequests')
  if (requests) {
    const load = () => {
      const current = latestUnit(unit.id)
      const target = requests.querySelector('div')
      target.innerHTML = requestsPage(current, 'mie', '', true)
      bindRequests(target, current, () => {
        render()
        const next = document.querySelector('#myRequests')
        next.open = true
        next.onToggleOpen()
      })
    }
    requests.onToggleOpen = load
    requests.ontoggle = () => {
      if (requests.open && !requests.querySelector('#requests')) load()
    }
  }
  bindTimeline(main, unit)
  const form = main.querySelector('#phase')
  if (!form || doctor) return
  form.onsubmit = async event => {
    event.preventDefault()
    const phase = Number(form.elements.stage.value)
    const month = form.dataset.period
    if (!Number.isInteger(phase) || phase < 0 || phase > 6) return
    form.inert = true
    try {
      await editUnit(unit.id, u => { u.phases[month] = phase })
      if (main.isConnected) render()
    } catch (error) {
      form.inert = false
      form.querySelector('[role=alert]').textContent = error.message
    }
  }
}
