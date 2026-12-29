import { standard, emptyTerms, openSites, updateStandard } from '../database/schedule.js'
import { effective, hoursAt, siteAt } from '../database/people.js'
import { byName } from '../database/qualifications.js'
import { registry, today } from '../database/registry.js'
import { clean, statuses, places, limits, saveSettings } from '../database/people.js'
import { escape as esc } from './common.js'
import {
  input, select, period, dates, actions, onSave, value,
  addGroup, remove, groupControls
} from './fields.js'

const weekly = 'type="number" min="0.01" max="168" step="0.01"'
const days = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']

// Usa gli identificativi delle sedi anche in caso di riapertura.
export function sitesFor(unit) {
  return registry.sites.filter(s => unit.periods.some(p => p.site === s.id))
}

function defaults(row = { start: today() }) {
  const policies = [
    ['', 'Da verificare'], ['yes', 'Incluse'], ['no', 'Escluse']
  ]
  const extra = !row.start || row.end || row.start > today() ? 'open' : ''
  return `<fieldset>
    <details ${extra}><summary>Imposta periodo</summary>
      ${period(row)}
    </details>
    <div class="pair">
      ${input('Ore settimanali', 'hours', row.hours, weekly)}
      ${select('Ore di pronto soccorso', 'ps', policies, row.ps)}
    </div>${remove}</fieldset>`
}

function activity(unit, task) {
  const profiles = unit.profiles?.filter(p => p.active) || []
  const fields = profiles.map(p =>
    select(p.name, 'profile-' + p.id, statuses, task?.defaults[p.id]))
  return `<fieldset data-id="${task?.id || ''}">
    ${input('Nome attività', 'task', task?.name, 'required maxlength="80"')}
    <div class="pair">${fields.join('')}</div>
    ${task ? '' : remove}</fieldset>`
}

export function settings(unit) {
  const hours = unit.hours ?? [{ start: today() }]
  return `<form id="settings">
    <section><h2>Orario comune</h2>
      <p>Indica le ore previste per il reparto. Puoi lasciarle da definire.
        Un turno di PS occupa sempre la fascia assegnata.</p>
      <div id="hours">${hours.map(defaults).join('')}</div>
      ${addGroup('moreHours', 'Nuovo periodo')}
    </section>
    <section><h2>Abilitazioni per qualifica</h2>
      <p>Registra le attività del reparto e scegli chi può svolgerle.
        Le schede personali ereditano questi valori.</p>
      <div id="tasks">
        ${(unit.tasks || []).map(t => activity(unit, t)).join('')}
      </div>
      ${addGroup('moreTasks', 'Aggiungi attività')}
    </section>
    ${actions(unit, 'Salva impostazioni')}
  </form>`
}

export function bindSettings(form, unit) {
  groupControls(form, '#moreHours', '#hours',
     () => defaults({ start: '', end: '' }))
  groupControls(form, '#moreTasks', '#tasks', () => activity(unit))
  onSave(form, unit, () => {
    const hours = Array.from(form.querySelectorAll('#hours fieldset'), row => ({
      ...dates(row), hours: value(row, 'hours'), ps: value(row, 'ps')
    }))
    let next = unit.tasks?.length || 0
    const tasks = Array.from(form.querySelectorAll('#tasks fieldset'), row => {
      const id = Number(row.dataset.id) || ++next
      const old = unit.tasks?.find(t => t.id === id)
      const defaults = { ...old?.defaults }
      for (const field of row.querySelectorAll('select')) {
        defaults[field.name.slice(8)] = field.value
      }
      return { id, name: value(row, 'task'), defaults }
    })
    return saveSettings(unit.id, hours, tasks)
  })
}

function terms(unit, row, base = false) {
  const regimes = ['Come il reparto', 'Tempo pieno', 'Part-time']
  const choices = days.map((d, i) => `<label class="tick">
    <input type="checkbox" name="day" value="${i}"
    ${row.days?.includes(i) ? 'checked' : ''}>${d}</label>`)
  const available = base ? openSites(unit) : sitesFor(unit)
  const sites = available.map(s =>
    select(s.name, 'site-' + s.id, places, row.sites?.[s.id]))
  const dates = base ? '' : period(row)
  return `<fieldset class="periodCard">${dates}
    <div class="pair">
      ${select('Regime', 'mode', regimes, row.mode)}
      ${input('Ore settimanali', 'hours', row.hours, weekly)}
    </div>
    <p>Ore vuote per usare quelle del reparto.</p>
    <strong>Giorni fissi, se previsti</strong>
    <div class="week">${choices.join('')}</div>
    <div class="pair">${sites.join('')}</div>
    ${base ? '' : remove}
  </fieldset>`
}

function rule(unit, row = { start: today() }) {
  const tasks = unit.tasks || []
  const maximum = row.type === 'Massimo mensile' ? row.value : ''
  const options = tasks.length ? ['Attività', ...limits] : limits
  return `<fieldset>
    ${select('Tipo di eccezione', 'type', options, row.type)}
    <div data-kind="Attività" class="pair">
      ${select('Attività', 'task', tasks.map(t => [t.id, t.name]), row.task)}
      ${select('Abilitazione', 'status', statuses, row.value)}
    </div>
    <div data-kind="Massimo mensile">
      ${input('Tipo di turno', 'shift', row.name, 'maxlength="80"')}
      ${input('Massimo al mese', 'limit', maximum, 'type="number" min="0"')}
    </div>
    <div data-kind="Altro vincolo">
      ${input('Vincolo operativo', 'note', row.name, 'maxlength="120"')}
    </div>
    <details ${!row.start || row.end || row.start > today() ? 'open' : ''}>
      <summary>Imposta periodo</summary>${period(row)}
    </details>${remove}
  </fieldset>`
}

export function conditions(unit, person) {
  const base = (unit.tasks || []).map(t =>
    `<small>${esc(t.name)} · ${esc(t.defaults[person.profile] || statuses[0])}</small>`)
  const regular = standard(person)
  const other = person.terms.filter(t => t !== regular)
  const time = hoursAt(unit, person)
  const sites = openSites(unit).filter(s => siteAt(person, s.id) !== 'Esclusa')
    .map(s => s.name + (siteAt(person, s.id) === 'Preferenziale' ? ' (preferita)' : ''))
  const status = [time ? time + ' ore' : 'Orario comune',
    sites.join(' · ') || 'Nessuna sede disponibile'].join(' · ')
  const timed = effective(person.terms)?.end
  const periods = other.map(t => `<details>
    <summary>${esc(t.start)} · ${esc(t.end || 'senza scadenza')}</summary>
    ${terms(unit, t)}</details>`)
  return `<section>
    <details id="moreTerms"><summary>Orario e sedi
      <small>${esc(status)}${timed ? ' · Temporaneo' : ''}</small>
    </summary>
    <div id="terms">
      ${timed ? '<p>È in corso una variazione. Modificala nei periodi.</p>' : ''}
      ${terms(unit, regular || emptyTerms(), true)}
    </div>
    <details id="periodOptions">
      <summary>Periodi e variazioni (${other.length})</summary>
      <div id="exceptions">${periods.join('')}</div>
      ${addGroup('newPeriod', 'Imposta periodo')}
    </details>
    </details>
    <details id="limits"><summary>Abilitazioni e vincoli (${person.rules.length})</summary>
    <div id="inherited">${base.join('')}</div>
    <p>${base.length ? 'Aggiungi solo le eccezioni ai valori della qualifica.'
      : 'Per le abilitazioni configura prima le attività nelle impostazioni del personale.'}
      Indica solo il vincolo, senza motivazioni sanitarie.</p>
    <div id="rules">${person.rules.map(r => rule(unit, r)).join('')}</div>
    ${addGroup('moreRules', 'Aggiungi eccezione')}
    </details>
  </section>`
}

export function bindConditions(form, unit, person) {
  const normal = form.querySelector('#terms fieldset')
  normal.oninput = normal.onchange = () => { normal.dataset.edited = 'yes' }
  normal.disabled = Boolean(effective(person.terms)?.end)
  const list = form.querySelector('#exceptions')
  const add = form.querySelector('#newPeriod')
  add.onclick = () => {
    // Una nuova variazione per volta, senza duplicare i periodi.
    const base = standard(person) || emptyTerms()
    list.insertAdjacentHTML('beforeend', terms(unit, { ...base, start: '', end: '' }))
    add.hidden = true
    list.lastElementChild.querySelector('input').focus()
  }
  list.onclick = e => {
    if (!e.target.matches('[data-remove]')) return
    const row = e.target.closest('fieldset')
    if (row.parentElement === list) {
      row.remove()
      add.hidden = false
    } else row.parentElement.remove()
  }
  groupControls(form, '#moreRules', '#rules', () => rule(unit))
  const rules = form.querySelector('#rules')
  function refresh() {
    for (const group of rules.querySelectorAll('[data-kind]')) {
      const type = value(group.closest('fieldset'), 'type')
      group.hidden = group.dataset.kind !== type
      for (const field of group.querySelectorAll('input, select')) {
        field.disabled = group.hidden
      }
    }
  }
  refresh()
  rules.onchange = refresh
  form.querySelector('#moreRules').addEventListener('click', refresh)
  const field = form.elements.profile
  field.oninput = () => {
    const name = clean(field.value)
    const role = name && byName(unit, name)
    const id = role?.id
    const hint = form.querySelector('#qualificationHint')
    if (!name) hint.textContent = ''
    else if (!role) hint.textContent = 'Sarà aggiunta al reparto al salvataggio.'
    else hint.textContent = role.active ? 'Già nel reparto' : 'Qualifica inattiva'
    const fields = form.querySelectorAll('#inherited small')
    fields.forEach((f, i) => {
      const task = unit.tasks[i]
      f.textContent = task.name + ' · ' + (task.defaults[id] || statuses[0])
    })
  }
  field.oninput()
}

function readRule(row) {
  const type = value(row, 'type')
  const result = { ...dates(row), type, task: 0, name: '', value: '' }
  if (type === 'Attività') {
    result.task = Number(value(row, 'task'))
    result.value = value(row, 'status')
  } else if (type === 'Massimo mensile') {
    result.name = value(row, 'shift')
    result.value = value(row, 'limit')
  } else if (type === 'Altro vincolo') result.name = value(row, 'note')
  return result
}

function extract(row, original = {}) {
  const checked = row.querySelectorAll('[name=day]:checked')
  const sites = { ...original.sites }
  for (const select of row.querySelectorAll('[name^=site-]')) {
    sites[select.name.slice(5)] = select.value
  }
  return {
    sites, days: Array.from(checked, el => Number(el.value)),
    mode: value(row, 'mode'), hours: value(row, 'hours')
  }
}

export function readConditions(form, person) {
  const old = standard(person)
  const extra = Array.from(form.querySelectorAll('#exceptions fieldset'),
    row => ({ ...dates(row), ...extract(row) }))
  const row = form.querySelector('#terms fieldset')
  const current = old ? [old, ...extra] : extra
  let terms = current
  if (!row.disabled && row.dataset.edited) {
    terms = updateStandard({ terms: old ? [old] : [] }, extract(row, old))
      .concat(extra)
  }
  const rules = Array.from(form.querySelectorAll('#rules fieldset'), readRule)
  return { terms, rules }
}
