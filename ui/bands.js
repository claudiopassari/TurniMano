import { today } from '../database/registry.js'
import { weekday } from '../database/agenda.js'
import { input, select, value } from './fields.js'
import { escape as esc } from './common.js'

const weekdays = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const patterns = [
  ['once', 'Data singola'], ['week', 'Ogni settimana'],
  ['two', 'Ogni due settimane'], ['month', 'Ogni mese, stesso giorno']
]
const holidays = [
  ['normal', 'Come gli altri giorni'], ['skip', 'Escludi festivi'],
  ['only', 'Solo festivi']
]

export function tick(name, id, label, checked) {
  return `<label class="tick"><input type="checkbox" name="${name}"
    value="${id}" ${checked ? 'checked' : ''}>${esc(label)}</label>`
}

export function checked(root, name) {
  return Array.from(root.querySelectorAll(`[name="${name}"]:checked`),
    input => Number(input.value))
}

function pause(row = {}) {
  return `<div class="pause times">
    ${input('Sospendi dal', 'begin', row.start, 'type="date" required')}
    ${input('Al', 'until', row.end, 'type="date" required')}
    <button class="light" type="button" data-cut>Rimuovi sospensione</button>
  </div>`
}

export function band(unit, rule = {}) {
  const start = rule.start || today()
  const days = rule.days || [weekday(start)]
  const profiles = (unit.profiles || []).filter(p => p.active || p.id === rule.profile)
  const options = [[0, 'Tutte'], ...profiles.map(p => [p.id, p.name])]
  const limits = 'type="number" min="1" step="1"'
  const extra = rule.profile || rule.autonomy || rule.max ||
    rule.pauses?.length || rule.festival && rule.festival !== 'normal'
  return `<fieldset class="band" data-id="${rule.id || 0}">
    <div class="times">
      ${input('Data iniziale', 'start', start, 'type="date" required')}
      ${select('Ripeti', 'repeat', patterns, rule.repeat)}
      <label data-stop>Fino al
        <input type="date" name="end" value="${esc(rule.end || '')}">
      </label>
    </div>
    <div class="week" data-days>
      ${weekdays.map((d, i) => tick('day', i, d, days.includes(i))).join('')}
    </div>
    <div class="times">
      ${input('Inizio', 'from', rule.from, 'type="time" required')}
      ${input('Fine', 'to', rule.to, 'type="time" required')}
      ${input('Medici minimi', 'min', rule.min ?? 1, limits + ' required')}
    </div>
    <small data-night></small>
    <details ${extra ? 'open' : ''}>
      <summary>Requisiti, festivi e sospensioni</summary>
      <div class="pair">
        ${input('Medici massimi', 'max', rule.max || '', limits)}
        ${input('Autonomi minimi', 'autonomy', rule.autonomy || '',
          'type="number" min="0" step="1"')}
        ${select('Qualifica richiesta', 'profile', options, rule.profile)}
        ${select('Festivi indicati nel calendario', 'festival', holidays, rule.festival)}
      </div>
      <div class="pauses">${(rule.pauses || []).map(pause).join('')}</div>
      <button class="light" data-pause type="button">+ Sospensione</button>
    </details>
    <button class="plain" data-cut type="button">Rimuovi fascia</button>
  </fieldset>`
}

export function bindBand(row) {
  const repeat = row.querySelector('[name=repeat]')
  const first = row.querySelector('[name=start]')
  const days = row.querySelector('[data-days]')
  const stop = row.querySelector('[data-stop]')
  let manual = Boolean(Number(row.dataset.id))
  days.oninput = days.onchange = () => { manual = true }
  function update() {
    stop.hidden = repeat.value === 'once'
    days.hidden = !['week', 'two'].includes(repeat.value)
    if (!manual && first.value) {
      days.querySelectorAll('input').forEach((el, i) => {
        el.checked = i === weekday(first.value)
      })
    }
    const from = value(row, 'from')
    const to = value(row, 'to')
    row.querySelector('[data-night]').textContent =
      from && to && to < from ? 'Termina il giorno successivo' : ''
  }
  update()
  row.oninput = update
  row.onchange = update
  row.querySelector('[data-pause]').onclick = () => {
    const list = row.querySelector('.pauses')
    const empty = list.querySelector(':invalid')
    if (empty) return empty.reportValidity()
    list.insertAdjacentHTML('beforeend', pause())
    list.lastElementChild.querySelector('input').focus()
  }
}

export function readBand(row, id, site, old) {
  const get = name => value(row, name)
  const repeat = get('repeat')
  const pauses = Array.from(row.querySelectorAll('.pause'), p => ({
    start: value(p, 'begin'), end: value(p, 'until')
  }))
  return {
    id, site, repeat, start: get('start'), end: repeat === 'once' ? '' : get('end'),
    days: ['week', 'two'].includes(repeat) ? checked(row, 'day') : [],
    from: get('from'), to: get('to'), min: Number(get('min')),
    max: Number(get('max')), autonomy: Number(get('autonomy')),
    profile: Number(get('profile')), festival: get('festival'), pauses,
    changes: old?.changes || {}
  }
}
