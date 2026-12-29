import { dayNumber } from '../database/agenda.js'
import { unit } from '../database/registry.js'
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
import { link, format, escape as esc } from './common.js'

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
  brush = { kind: '', level: priority[0], from: '', to: '' }
}
resetBrush()

function profile(u, me) {
  const people = staff(u).map(p => [p.id, fullName(p) + ' · ' + p.code])
  people.sort((a, b) => a[1].localeCompare(b[1], 'it'))
  if (!people.length) return `<section>Aggiungi prima i medici del reparto.
    ${link(u.id + '/personale', 'Apri Personale', 'users')}</section>`
  if (!me) people.unshift(['', 'Scegli il tuo nome'])
  return `<div class="demoProfile">
    ${select('Profilo demo', 'profileDemo', people, me?.id)}</div>`
}

function tools(u) {
  const kinds = Object.keys(labels).filter(k =>
    !preference(k) || policy(u).preferences)
  const buttons = kinds.map(k =>
    `<button type="button" data-kind="${k}" aria-pressed="${brush.kind === k}">
      ${labels[k][0]}</button>`)
  return `<div class="palette">
    ${buttons.join('')}
    <details><summary>Priorità</summary>
      ${select('Priorità delle prossime richieste', 'level', priority, brush.level)}
    </details></div>
    <div class="times" id="wishTime" ${timed(brush.kind) ? '' : 'hidden'}>
      ${input('Dalle', 'from', brush.from, 'type="time"')}
      ${input('Alle', 'to', brush.to, 'type="time"')}
    </div>`
}

function instructions() {
  if (!brush.kind) return 'Scegli il tipo, poi tocca i giorni.'
  const level = brush.level === priority[0] ? '' : ' · ' + brush.level
  return labels[brush.kind][0] + level + ' · Tocca per inviare o ritirare.'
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
    ${link(u.id + '/richieste/mie', 'Storico e richieste avanzate', 'clipboard-list')}`
}

export function wishPage(u, day) {
  const me = personal(u)
  const head = calendarTabs(u.id, day, '/desiderata')
  const path = n => u.id + '/calendario/' + n + '/desiderata'
  const cell = (n, number) => `<button data-date="${dateKey(n)}"
    ${me ? '' : 'disabled'} aria-label="${format(n)}" data-label="${format(n)}"
    ${n === 0 ? 'aria-current="date"' : ''}>
    ${number}<span></span></button>`
  const month = dateKey(day).slice(0, 7)
  const legend = '<small>· In attesa &nbsp; ✓ Accolta &nbsp; ◇ Accordo interno</small>'
  const grid = monthGrid(day, path, cell, me ? legend : '')
  const preview = staff(u).length ? `<div class="wishWorkspace">
    <small id="wishNote">Scegli il profilo una volta per attivare i giorni.</small>
    ${grid}</div>` : ''
  const content = me ? `<div class="wishWorkspace">
    <div class="wishTools">${tools(u)}</div>
    <small role="status" id="wishNote">${instructions()}</small>
    ${grid}
    <section id="recap">${recap(u, month)}</section></div>` : preview
  return head + `<div id="wishBoard" data-month="${month}">
    ${profile(u, me)}<div role="alert" id="wishError"></div>${content}</div>`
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
  const match = rows.find(r => r.kind === kind && !r.task &&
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
  return labels[kind][0] + ' · ' + result + warn + colleagueNote(saved, person, start)
}

export function bindWishes(main, u, render) {
  const root = main.querySelector('#wishBoard')
  const demo = root.querySelector('[name=profileDemo]')
  if (!demo) return
  const error = root.querySelector('#wishError')
  const me = personal(u)
  let queue = Promise.resolve()
  demo.onchange = async () => {
    if (!demo.value) return
    root.inert = true
    try {
      await queue
      await chooseProfile(u.id, Number(demo.value))
      if (root.isConnected) {
        resetBrush()
        render()
      }
    } catch (issue) {
      root.inert = false
      demo.value = me?.id || ''
      error.textContent = issue.message
    }
  }
  if (!me) return
  const note = root.querySelector('#wishNote')
  const time = root.querySelector('#wishTime')
  paint(root, u, me.id)
  root.onchange = e => {
    const { name, value } = e.target
    if (!['level', 'from', 'to'].includes(name)) return
    brush[name] = value
    note.textContent = instructions()
    if (name === 'level') e.target.closest('details').open = false
  }
  root.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    error.textContent = ''
    const { kind, date } = button.dataset
    if (kind) {
      brush.kind = brush.kind === kind ? '' : kind
      for (const b of root.querySelectorAll('[data-kind]')) {
        b.setAttribute('aria-pressed', b.dataset.kind === brush.kind)
      }
      time.hidden = !timed(brush.kind)
      note.textContent = instructions()
      return
    }
    if (!date) return
    if (!brush.kind) {
      const rows = onDate(unit(u.id), date, me.id)
      note.textContent = rows.map(r => labels[r.kind][0] + ' · ' + outcome(r))
        .join(', ') || instructions()
      return
    }
    const data = {
      person: me.id, kind: brush.kind, start: date, task: 0,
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
      view.href = '#' + u.id + '/calendario/' + offset
      const updated = unit(u.id)
      paint(root, updated, me.id)
      note.textContent = shortDate(date) + ' · ' + result
      root.querySelector('#recap').innerHTML = recap(updated, root.dataset.month)
    }).catch(issue => {
      error.textContent = shortDate(date) + ' · ' + issue.message
      error.scrollIntoView({ block: 'nearest' })
    })
  }
}
