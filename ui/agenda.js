import { published as finalPhase } from '../database/phases.js'
import { registry } from '../database/registry.js'
import { bookings } from '../database/agenda.js'
import { fullName } from '../database/people.js'
import { select } from './fields.js'
import { dateAt, format, escape as esc } from './common.js'

let site = 0

export function bySite(unit, slot) {
  return !unit.phases || !site || slot.sites.includes(site)
}

export function siteFilter(unit) {
  const sites = registry.sites.filter(s => unit.periods.some(p => p.site === s.id))
  return `<div id="bySite">${select('Presidio','site',[[0,'Tutti i presidi'],
    ...sites.map(s => [s.id,s.name])],site)}</div>`
}

export function bindSite(main, render) {
  const filter = main.querySelector('#bySite select')
  if (!filter) return
  filter.onchange = () => {
    site = Number(filter.value)
    render()
    document.querySelector('#bySite select').focus({preventScroll:true})
  }
}

export function week(unit, start, mine, visible) {
  const days = []
  for (let i = 0; i < 7; i++) {
    const n = start + i
    const dateValue = dateAt(n)
    const key = dateValue.getFullYear() + '-' + String(dateValue.getMonth()+1).padStart(2,'0')
    const published = unit.phases[key] === finalPhase
    const shifts = mine && !published ? [] : visible(unit,n,mine)
    const list = shifts.map(s => {
      const t = unit.tasks.find(t => t.id === s.task)
      const place = s.sites.map(id => registry.sites.find(p => p.id === id).name)
      const when = s.from + '–' + s.to + (s.day === s.last ? '' : ' (+1)')
      const names = bookings(unit,s).map(b => fullName(unit.staff.find(p => p.id === b.person)))
      return `<div class="agendaRow" style="border-color:${t.color}">
        <b>${when}</b> · ${esc(s.rule.title || t.name)} · ${esc(place.join(' + '))}
        ${mine ? '' : '<small>' + esc(names.join(', ') || 'Da assegnare') + '</small>'}</div>`
    })
    const date = format(n,{weekday:'long',day:'numeric',month:'long'})
    days.push(`<div><a href="#${unit.id}/calendario/${n}">${date}</a>
      ${list.join('') || (mine && !published ? '<small>Da pubblicare</small>' :
        '<small>Nessun turno in questa vista</small>')}</div>`)
  }
  return `<details class="weekAgenda"><summary>Agenda · 7 giorni dal
    ${format(start,{day:'numeric',month:'long'})}</summary>
    <section>${days.join('')}</section></details>`
}
