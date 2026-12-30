import { registry, today } from '../database/registry.js'
import { fullName, staff } from '../database/people.js'
import { dayNumber } from '../database/agenda.js'
import {
  entries, official, policy, preference, types, live, effectiveDays, touches
} from '../database/availability.js'
import { history, balance } from '../database/balances.js'
import { outcome, risks } from '../database/requests.js'
import { escape as esc, link } from './common.js'
import { input, select } from './fields.js'
import { tick } from './bands.js'

const date = day => day.split('-').reverse().join('/')
const number = n => n.toLocaleString('it-IT', { maximumFractionDigits: 2 })

function warning(unit, risk, me) {
  const { slot, count, alternatives, booked } = risk
  const offset = dayNumber(slot.day) - dayNumber(today())
  const task = unit.tasks.find(t => t.id === slot.task)
  const sites = slot.sites.map(id => registry.sites.find(s => s.id === id).name)
  const title = [date(slot.day), slot.from, slot.rule.code || task.code, sites.join(' + ')].join(' · ')
  const names = alternatives.slice(0, 3).map(c => fullName(c.person))
  const solution = names.length ? 'Da valutare · ' + names.join(', ')
    : 'Valuta altre date o una diversa copertura.'
  const status = booked ? 'Turno già assegnato' : 'Possibile scopertura'
  if (me) return `<small class="attention">${status} · ${esc(title)}</small>`
  return `<div class="attention">
    ${link(unit.id + '/calendario/' + offset, esc(title))}
    <small>${status} · Disponibili stimati ${count} su ${slot.rule.min} richiesti</small>
    <small>${esc(solution)}</small>
  </div>`
}

function actions(row, personal) {
  const button = (op, text, style = 'light') =>
    `<button class="${style}" type="button" data-do="${op}">${text}</button>`
  if (personal) return row.status === 'pending' ? button('withdrawn', 'Ritira') : ''
  if (row.status === 'pending') {
    return button('accept', 'Accogli', '') + button('declined', 'Rifiuta')
  }
  if (row.status === 'agreed') {
    return button('approved', 'Registra autorizzazione', '') + button('revoked', 'Revoca')
  }
  if (row.status === 'approved') return button('revoked', 'Revoca')
  return ''
}

function card(unit, r, me) {
  const p = staff(unit).find(p => p.id === r.person)
  const task = unit.tasks?.find(t => t.id === r.task)
  const label = preference(r.kind) && !task
    ? (r.kind === 'prefer' ? 'Preferisco lavorare' : 'Preferisco riposare')
    : types[r.kind] + (task ? ' · ' + task.name : '')
  const last = r.days[r.days.length - 1]
  const range = r.days.length > 1 ? ' – ' + date(last) + ' · ' + r.days.length + ' giorni' : ''
  const hours = r.from ? ' · ' + r.from + ' – ' + r.to + (r.to < r.from ? ' (+1)' : '') : ''
  const disabled = preference(r.kind) && !policy(unit).preferences
  const controls = actions(r, me)
  const forecast = risks(unit, r)
  const warnings = forecast.map(risk => warning(unit, risk, me))
  const more = warnings.length > 1 ? `<details>
    <summary>Altre fasce da verificare (${warnings.length - 1})</summary>
    ${warnings.slice(1).join('')}</details>` : ''
  const partial = r.status === 'pending' && !me && r.days.length > 1
  const detail = r.days.map(day => {
    if (partial) return tick('grant', day, date(day), true)
    const result = r.granted.includes(day) && live(r) ? ' · Accolta' : ''
    return `<small>${date(day)}${result}</small>`
  })
  const log = r.history.map(h =>
    `<small>${new Date(h.date).toLocaleString('it-IT')} · ${h.actor} · ${h.action}</small>`)
  const person = me ? '' : esc(fullName(p)) + ' · ' + esc(p.code)
  return `<article class="requestCard" data-number="${r.id}" data-state="${r.status}">
    <div class="requestTitle"><strong>${person || esc(label)}</strong>
      <span>${outcome(r)}</span></div>
    ${person ? `<div>${esc(label)}</div>` : ''}
    <div>${date(r.days[0])}${range}${hours}</div>
    <small>Priorità ${r.level.toLowerCase()}${disabled ? ' · Preferenza sospesa' : ''}</small>
    ${warnings[0] || ''}${more}
    ${partial ? `<details class="partial">
      <summary>Scegli i giorni da accogliere</summary>
      <div class="week">${detail.join('')}</div>
      <small>I giorni esclusi non saranno accolti.</small>
    </details>` : ''}
    <details class="trace">
      <summary>Storico${me ? '' : ' e confronto'}</summary>
      ${me ? '' : `<small data-stats="${p.id}"></small>`}
      ${log.join('')}
      ${!partial && r.days.length > 1 ? detail.join('') : ''}
    </details>
    ${controls ? `<div class="requestActions">${controls}</div>` : ''}
  </article>`
}

export function requestList(unit, me, months, filter, day) {
  const list = entries(unit).filter(r => {
    if (me && me.id !== r.person) return false
    return !day || (live(r) && touches(r, effectiveDays(r), { day, task: r.task }))
  }).reverse()
  if (!list.length) return '<p id="noRequests">Nessuna richiesta registrata.</p>'
  const open = list.filter(r => ['pending', 'agreed'].includes(r.status))
  const others = list.filter(r => !['pending', 'agreed'].includes(r.status))
  const order = [...open, ...others]
  const options = [['all', 'Tutte'], ['open', 'Da valutare'], ['closed', 'Con esito']]
  const periods = [1, 3, 6, 12].map(n => [n, n === 1 ? '1 mese' : n + ' mesi'])
  return `<div class="requestFilters">
    ${select('Richieste', 'filter', options, filter)}
    ${me ? '' : select('Confronto', 'months', periods, months)}
  </div>
  <div id="requestsList">${order.map(r => card(unit, r, me)).join('')}</div>
  <p id="noResults" hidden>Nessuna richiesta con questo filtro.</p>`
}

export function updateList(root, unit, state) {
  const list = root.querySelector('#requestsList')
  if (!list) return
  const summaries = new Map()
  let count = 0
  for (const article of list.children) {
    const open = ['pending', 'agreed'].includes(article.dataset.state)
    article.hidden = state.filter !== 'all' && open !== (state.filter === 'open')
    if (!article.hidden) count++
    const stats = article.querySelector('[data-stats]')
    if (!stats) continue
    const id = Number(stats.dataset.stats)
    if (!summaries.has(id)) summaries.set(id, history(unit, id, state.months))
    const h = summaries.get(id)
    stats.textContent = [
      'Richieste ' + h.requests, 'Rifiuti ' + h.declined,
      'Parziali ' + h.partial, 'Giorni richiesti ' + h.requested,
      'Giorni accolti ' + h.granted
    ].join(' · ')
  }
  root.querySelector('#noResults').hidden = count > 0
}

export function personalBalances(unit, me) {
  const forms = official.map(kind => {
    const result = balance(unit, me.id, kind)
    const unitName = kind === 'holiday' ? 'giorni' : 'ore'
    const amount = result.remaining === null ? 'Da impostare' : number(result.remaining)
    return `<form data-balance="${kind}">
      <strong>${types[kind]} · ${amount} (${unitName})</strong>
      <small>In attesa ${number(result.pending)} · Futuri autorizzati ${number(result.future)}</small>
      <div class="pair">
        ${input('Saldo iniziale', 'amount', result.base?.value,
          'type="number" step="0.01" required')}
        ${input('Aggiornato al', 'date', result.base?.date || today(),
          `type="date" max="${today()}" required`)}
      </div>
      <button class="light">Aggiorna saldo</button>
    </form>`
  })
  return `<details id="balances"><summary>I miei saldi indicativi</summary>
    <small>Il saldo include la data indicata. Ferie in giorni di calendario,
      permessi e recuperi in ore. Nessun valore amministrativo.</small>
    ${forms.join('')}</details>`
}
