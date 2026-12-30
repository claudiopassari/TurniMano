import { alerts } from './coordination.js'
import { doctor } from './role.js'
import { doctorPicker, bindPicker } from './doctor-picker.js'
import { dayNumber } from '../database/agenda.js'
import { unit, trial } from '../database/registry.js'
import { fullName, staff } from '../database/people.js'
import { chooseProfile, onDate } from '../database/review.js'
import { decide, outcome, submitRequest, risks } from '../database/requests.js'
import {
  colleagues, effectiveDays, entries, live, policy, preference, priority
} from '../database/availability.js'
import { description } from './review.js'
import { dateKey } from './planning.js'
import { calendarTabs, monthGrid } from './month.js'
import { input, select } from './fields.js'
import { link, format } from './common.js'

const labels = {
  holiday: ['Ferie', 'FE'], off: ['Giorno libero', 'GL'],
  unavailable: ['Indisponibile', 'IN'], permit: ['Permesso', 'PE'],
  recovery: ['Recupero', 'RE'], prefer: ['Vorrei lavorare', 'L'],
  avoid: ['Vorrei riposare', 'R']
}
const personal = u => staff(u).find(p => p.mine)
const timed = k => ['permit', 'recovery'].includes(k)
const shortDate = day => day.slice(5).split('-').reverse().join('/')
let brush
export function resetBrush() {
  brush = { kind: '', task: 0, level: priority[0], from: '', to: '' }
}
resetBrush()

function levels() {
  return priority.map(level =>
    `<button type="button" data-level="${level}"
      aria-pressed="${level === brush.level}">${level}</button>`).join('')
}

function tools(u) {
  const kinds = Object.keys(labels).filter(k =>
    !preference(k) || policy(u).preferences)
  const buttons = kinds.map(k =>
    `<button type="button" data-kind="${k}" aria-pressed="${brush.kind === k}">
      ${u.posts && preference(k) ? (k === 'prefer' ? 'Vorrei fare' : 'Vorrei evitare') : labels[k][0]}</button>`)
  return `<div class="palette">
    ${buttons.join('')}
    <details><summary>Priorità</summary>
      <small>Indicativa · Non decide le assegnazioni</small>
      <div class="levels">${levels()}</div>
    </details></div>
    ${u.posts ? `<div id="wishTarget" ${preference(brush.kind) ? '' : 'hidden'}>
      ${select('Attività', 'wishTask', [[0,'Qualsiasi attività'],
        ...(u.tasks || []).map(t => [t.id,t.name])],brush.task)}</div>` : ''}
    <div class="times" id="wishTime" ${timed(brush.kind) ? '' : 'hidden'}>
      ${input('Dalle', 'from', brush.from, 'type="time"')}
      ${input('Alle', 'to', brush.to, 'type="time"')}
    </div>`
}

function instructions() {
  if (!brush.kind) return 'Scegli il tipo, poi tocca i giorni.'
  const level = brush.level === priority[0] ? '' : ' · ' + brush.level
  const name = brush.task && preference(brush.kind)
    ? (brush.kind === 'prefer' ? 'Vorrei fare' : 'Vorrei evitare') : labels[brush.kind][0]
  return name + level + ' · Tocca per inviare o ritirare.'
}

function recap(u, month) {
  const rows = entries(u).filter(r => live(r) && r.person === personal(u).id)
  const days = rows.flatMap(r => effectiveDays(r)
    .filter(d => d.startsWith(month)).map(day => ({ r, day })))
  days.sort((a, b) => a.day.localeCompare(b.day))
  const list = days.map(({ r, day }) =>
    `<div class="wishRow" data-tint="${r.kind}">
      <strong>${shortDate(day)}</strong>
      <span>${description(u, r)}<small>${outcome(r)}</small></span>
    </div>`)
  return `<h2>Le mie desiderata</h2>
    ${list.join('') || '<small>Nessuna richiesta attiva nel mese.</small>'}
    ${doctor && u.phases ? '' : link(u.id + '/richieste/mie', 'Storico e richieste avanzate', 'clipboard-list')}`
}

export function wishPage(u, day, footer = '') {
  const me = personal(u)
  const head = footer ? '' : calendarTabs(u.id, day, '/desiderata')
  const path = n => u.id + '/calendario/' + n + '/desiderata'
  const cell = (n, number) => `<button data-date="${dateKey(n)}"
    ${me ? '' : 'disabled'} aria-label="${format(n)}" data-label="${format(n)}"
    ${n === 0 ? 'aria-current="date"' : ''}>
    ${number}<span></span></button>`
  const month = dateKey(day).slice(0, 7)
  const legend = '<small>· In attesa &nbsp; ✓ Accolta &nbsp; ◇ Accordo interno</small>'
  const grid = monthGrid(day, path, cell, me ? legend : '', footer)
  const preview = staff(u).length ? `<div class="wishWorkspace">
    <small id="wishNote">Scegli il profilo una volta per attivare i giorni.</small>
    ${grid}</div>` : ''
  const content = me ? `<div class="wishWorkspace">
    <div class="wishTools">${tools(u)}</div>
    <small role="status" id="wishNote">${instructions()}</small>
    ${grid}
    <section id="recap">${recap(u, month)}</section></div>` : preview
  return head + `<div id="wishBoard" data-month="${month}">
    ${doctorPicker(u)}<div role="alert" id="wishError"></div>${content}</div>`
}

// Aggiorna solo le celle. Il dito e il focus restano sullo stesso giorno.
function paint(root, u, id) {
  for (const cell of root.querySelectorAll('[data-date]')) {
    const rows = onDate(u, cell.dataset.date, id)
    const r = rows[0]
    const mark = r?.status === 'approved' ? '✓' : r?.status === 'agreed' ? '◇' : '·'
    const extra = rows.length > 1 ? '+' : ''
    cell.dataset.tint = r?.kind || ''
    cell.querySelector('span').textContent = r ? labels[r.kind][1] + mark + extra : ''
    const list = rows.map(x => labels[x.kind][0] + ', ' + outcome(x))
    cell.setAttribute('aria-label', [cell.dataset.label, ...list].join(', '))
  }
}

function colleagueNote(u, id, day) {
  const ids = colleagues(u, id, day)
  if (Array.isArray(ids)) {
    const names = ids.map(x => fullName(staff(u).find(p => p.id === x)))
    return names.length ? ' · ' + names.join(', ') : ''
  }
  return ids ? ' · Altri richiedenti ' + ids : ''
}

async function toggle(u, data) {
  const { person, kind, start, from, to } = data
  const rows = onDate(u, start, person)
  const match = rows.find(r => r.kind === kind && r.task === data.task &&
    r.from === from && r.to === to && effectiveDays(r).includes(start))
  if (match) {
    if (match.status !== 'pending') return outcome(match) + ' · Modifica protetta.'
    if (match.days.length > 1) return 'Periodo intero · Gestiscilo in Le mie.'
    await decide(u.id, match.id, 'withdrawn', undefined, true)
    return 'Richiesta ritirata'
  }
  const result = await submitRequest(u.id, data, true)
  const saved = unit(u.id)
  const r = entries(saved).at(-1)
  const warn = risks(saved, r).length ? ' · Possibile conflitto' : ''
  return (data.task ? (kind === 'prefer' ? 'Vorrei fare' : 'Vorrei evitare') : labels[kind][0]) + ' · ' + result + warn + colleagueNote(saved, person, start)
}

export function bindWishes(main, u, render) {
  const root = main.querySelector('#wishBoard')
  const error = root.querySelector('#wishError')
  const me = personal(u)
  let queue = Promise.resolve()
  bindPicker(main, u, async id => {
    await queue
    await chooseProfile(u.id, id)
    if (root.isConnected) {
      resetBrush()
      render()
    }
  })
  if (!me) return
  const note = root.querySelector('#wishNote')
  const time = root.querySelector('#wishTime')
  paint(root, u, me.id)
  root.onchange = e => {
    const { name, value } = e.target
    if (name === 'wishTask') {
      brush.task = Number(value)
      note.textContent = instructions()
      return
    }
    if (!['from', 'to'].includes(name)) return
    brush[name] = value
    note.textContent = instructions()
  }
  root.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    error.textContent = ''
    const { kind, date, level } = button.dataset
    if (level) {
      brush.level = level
      for (const b of root.querySelectorAll('[data-level]')) {
        b.setAttribute('aria-pressed', b.dataset.level === level)
      }
      const panel = button.closest('details')
      panel.open = false
      panel.querySelector('summary').focus({ preventScroll: true })
      note.textContent = instructions()
      return
    }
    if (kind) {
      brush.kind = brush.kind === kind ? '' : kind
      for (const b of root.querySelectorAll('[data-kind]')) {
        b.setAttribute('aria-pressed', b.dataset.kind === brush.kind)
      }
      time.hidden = !timed(brush.kind)
      const target = root.querySelector('#wishTarget')
      if (target) target.hidden = !preference(brush.kind)
      note.textContent = instructions()
      return
    }
    if (!date) return
    if (trial) {
      const offset = dayNumber(date) - dayNumber(dateKey(0))
      root.dataset.offset = offset
      for (const tab of main.querySelectorAll('.calendarTabs a')) {
        tab.hash = tab.hash.replace(/calendario\/-?\d+/, 'calendario/' + offset)
      }
    }
    if (!brush.kind) {
      const rows = onDate(unit(u.id), date, me.id)
      note.textContent = rows.map(r => labels[r.kind][0] + ' · ' + outcome(r))
        .join(', ') || instructions()
      return
    }
    const data = {
      person: me.id, kind: brush.kind, start: date,
      task: preference(brush.kind) ? brush.task : 0,
      level: brush.level, from: '', to: ''
    }
    if (timed(brush.kind)) {
      data.from = time.querySelector('[name=from]').value
      data.to = time.querySelector('[name=to]').value
      if (!data.from || !data.to) {
        note.textContent = 'Indica l’orario, poi tocca il giorno.'
        time.querySelector(data.from ? '[name=to]' : '[name=from]').focus()
        return
      }
    }
    // Conserva l'ordine dei tocchi anche quando IndexedDB sta scrivendo.
    queue = queue.then(async () => {
      const result = await toggle(unit(u.id), data)
      if (!root.isConnected) return
      const offset = dayNumber(date) - dayNumber(dateKey(0))
      const view = main.querySelector('.calendarTabs a.current + a')
      if (!trial) view.href = '#' + u.id + '/calendario/' + offset
      const updated = unit(u.id)
      paint(root, updated, me.id)
      const box = main.querySelector('#issues')
      if (box) box.innerHTML = alerts(updated)
      const requests = main.querySelector('#myRequests')
      if (requests?.open) requests.onToggleOpen()
      else requests?.querySelector('#requests')?.remove()
      note.textContent = shortDate(date) + ' · ' + result
      root.querySelector('#recap').innerHTML = recap(updated, root.dataset.month)
    }).catch(issue => {
      error.textContent = shortDate(date) + ' · ' + issue.message
      error.scrollIntoView({ block: 'nearest' })
    })
  }
}
