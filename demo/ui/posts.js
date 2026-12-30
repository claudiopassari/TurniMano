import { escape as esc, link } from './common.js'
import { input, onSave, value } from './fields.js'
import { tick, checked } from './bands.js'
import { today } from '../database/registry.js'
import { dayNumber, dayString } from '../database/agenda.js'
import { lastBooking, newSeries } from '../database/posts.js'
import { pair, saveActivity } from '../database/activities.js'

const weekdays = ['Lun','Mar','Mer','Gio','Ven','Sab','Dom']
const series = t => t.rules?.filter(r => !r.archived) || []

export function postList(unit, tasks, sites) {
  const columns = sites.map(s => `<th scope="col">${esc(s.name)}</th>`)
  const rows = tasks.map(t => {
    const path = unit.id + '/attivita/' + t.id
    const shifts = series(t)
    const n = shifts[0]?.min
    const label = n ? n + (n === 1 ? ' persona' : ' persone') + ' · ' +
      shifts.length + (shifts.length === 1 ? ' turno' : ' turni') : 'Da configurare'
    const flags = sites.map(s => {
      const set = t.sites?.includes(s.id)
      return `<td><a href="#${path}" class="flag" data-enabled="${!!set}"
        aria-label="${esc(t.name)} · ${esc(s.name)} · ${set ? 'attiva' : 'inattiva'}">
        <b>${set ? '✓' : '–'}</b></a></td>`
    })
    return `<tr><th scope="row"><a href="#${path}" style="--post:${t.color}">
      <span>${esc(t.code)}</span><div>${esc(t.name)}<small>${label}</small></div>
      </a></th>${flags.join('')}</tr>`
  })
  return `<section class="taskList"><h2>Attività per presidio</h2>
    <small>Apri una riga per modificare presidi, copertura e turni.</small>
    <div class="postGrid"><table><thead><tr><th>Postazione</th>${columns.join('')}</tr></thead>
    <tbody>${rows.join('')}</tbody></table></div>
    ${link(unit.id + '/attivita/nuova', '+ Aggiungi postazione')}</section>`
}

function shift(r = {}) {
  const days = r.days || [0,1,2,3,4]
  return `<fieldset class="shiftRow" data-id="${r.id || 0}">
    <legend>Turno settimanale</legend>
    <div class="week">${weekdays.map((d,i) => tick('week', i, d, days.includes(i))).join('')}</div>
    <div class="times">
      ${input('Dalle','from',r.from || '08:00','type="time" required')}
      ${input('Alle','to',r.to || '14:00','type="time" required')}
      <button type="button" class="plain" data-cut>Rimuovi</button>
    </div><small data-next></small></fieldset>`
}

function effective(unit, task) {
  const last = lastBooking(unit, task)
  return last && last >= today() ? dayString(dayNumber(last) + 1) : today()
}

export function postFields(unit, task, sites) {
  const profiles = unit.profiles.filter(p => p.active || task.needs?.[p.id])
  const counts = profiles.map(p => input(p.name,'need-' + p.id,
    task.needs?.[p.id] ?? (p.id === 1 ? 1 : 0),
    'type="number" min="0" max="99" required step="1"'))
  const others = unit.tasks?.filter(t => t.id !== task.id) || []
  const checks = others.map(t => tick('compatible',t.id,t.name,
    unit.compatible?.[pair(task.id,t.id)]))
  const locations = sites.map(s => tick('location', s.id, s.name,
    task.sites?.includes(s.id) || sites.length === 1))
  const start = effective(unit, task)
  return `<h3>Presidi</h3><div class="week">${locations.join('')}</div>
    <small>Più presidi selezionati condividono la stessa équipe.
    Per équipe separate aggiungi una postazione per presidio.</small>
    </section><section><div class="line"><h2>Copertura per turno</h2>
      <output id="requiredTeam"></output></div>
    <div class="pair">${counts.join('')}</div>
    <small>Prima gli specializzandi per i loro posti. Un dirigente può sostituirli.</small>
    ${checks.length ? `<details><summary>Compatibilità con altre attività</summary>
      <small>Senza spunte la presenza è esclusiva. Seleziona le attività che possono
      condividere personale nello stesso presidio e orario.</small>
      <div class="pair">${checks.join('')}</div></details>` : ''}
    </section><section><h2>Turni</h2>
    <small>Modifiche dal ${start.split('-').reverse().join('/')} · Per fine a mezzanotte usa 00:00.</small>
    <div id="shifts">${series(task).map(shift).join('') || shift()}</div>
    <button class="light" type="button" id="moreShifts">+ Aggiungi turno</button></section>`
}

export function bindPost(form, unit, old) {
  const list = form.querySelector('#shifts')
  const fields = [...form.querySelectorAll('[name^="need-"]')]
  function update() {
    const total = fields.reduce((n,f) => n + Number(f.value), 0)
    form.querySelector('output').textContent = total + (total === 1 ? ' persona' : ' persone')
    for (const row of list.children) {
      row.querySelector('[data-next]').textContent = value(row,'to') < value(row,'from')
        ? 'Termina il giorno successivo' : ''
      row.querySelector('[data-cut]').hidden = list.children.length === 1
    }
  }
  form.addEventListener('input', update)
  form.querySelector('#moreShifts').onclick = () => {
    list.insertAdjacentHTML('beforeend', shift({ days: [5,6] }))
    update()
    list.lastElementChild.querySelector('input').focus()
  }
  list.onclick = e => {
    if (!e.target.matches('[data-cut]')) return
    e.target.closest('fieldset').remove()
    update()
  }
  update()
  onSave(form, unit, () => {
    const needs = Object.fromEntries(fields.map(f => [f.name.slice(5), Number(f.value)]))
    const sites = checked(form,'location')
    const shifts = [...list.children].map(row => ({
      id: Number(row.dataset.id), days: checked(row,'week'),
      from: value(row,'from'), to: value(row,'to')
    }))
    const task = newSeries(old, { sites, needs, shifts }, effective(unit, old))
    task.name = value(form,'task')
    task.code = value(form,'code').toUpperCase()
    task.color = value(form,'color')
    return saveActivity(unit.id, task, checked(form,'compatible'))
  }, 'attivita')
}
