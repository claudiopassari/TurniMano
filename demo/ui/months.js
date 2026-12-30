import { bindTimeline } from './timeline.js'
import { dayNumber } from '../database/agenda.js'
import { editUnit } from '../database/people.js'
import { today } from '../database/registry.js'
import { dateKey } from './planning.js'
import { doctor } from './role.js'
import { format } from './common.js'

const stages = ['Da programmare', 'Raccolta desiderata', 'Coordinamento',
  'Attesa Direzione', 'Turni ricevuti', 'Riconciliazione',
  'Assegnazioni interne', 'Pubblicato']

export function months(unit, offset, view) {
  if (!unit.phases) return ''
  const selected = dateKey(offset).slice(0, 7)
  const current = today().slice(0, 7)
  const keys = [...new Set([...Object.keys(unit.phases), selected])].sort()
  const phase = unit.phases[selected] || 0
  const cards = keys.map(key => {
    const n = dayNumber(key + '-01') - dayNumber(today())
    const label = format(n, { month: 'short', year: 'numeric' })
    const step = unit.phases[key] || 0
    const status = step === 7 && key < current ? 'Completato' : stages[step]
    const path = unit.id + '/calendario/' + (key === current ? 0 : n) + view
    return `<a href="#${path}" data-month-key="${key}"
      ${key === selected ? 'aria-current="true"' : ''}>
      <strong>${label}</strong>
      <progress aria-label="Fase del mese" max="7" value="${step}"></progress>
      <small>${status} · ${step === 7 ? '100%' : step + '/7'}</small></a>`
  })
  const options = stages.slice(0, 7).map((text, i) =>
    `<option value="${i}" ${phase === i ? 'selected' : ''}>${i} · ${text}</option>`)
  const controls = !doctor && selected > current ? `
    <form id="phase" data-period="${selected}">
      <label>Simula fase di ${format(offset, {month:'long', year:'numeric'})}
        <select name="stage">${options.join('')}</select></label>
      <button>Applica</button>
      <small>Solo indicatore demo. Turni e richieste restano invariati.</small>
      <small role="alert"></small>
    </form>` : ''
  return `<div class="periods" aria-label="Mesi del reparto">${cards.join('')}</div>
    ${unit.timeline?.[selected]?.length ? `<button id="timeline" class="light"
      data-key="${selected}">Storico di ${format(offset, {month:'long',year:'numeric'})}</button>` : ''}
    ${controls}`
}

export function bindMonths(main, unit, render) {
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
