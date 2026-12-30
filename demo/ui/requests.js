import { doctor } from './role.js'
import { staff } from '../database/people.js'
import { dayNumber, dayString } from '../database/agenda.js'
import { decide, savePolicy, submitRequest } from '../database/requests.js'
import { saveBalance } from '../database/balances.js'
import { link } from './common.js'
import { value } from './fields.js'
import {
  requestForm, rulesForm, bindRequestForm, readRequest, readPolicy
} from './request-form.js'
import { requestList, updateList, personalBalances } from './request-list.js'

const views = new Map()
const personal = unit => staff(unit).find(p => p.mine)
const tabs = [
  ['reparto', 'Reparto'], ['mie', 'Le mie'], ['regole', 'Regole']
]

function content(unit, view, day, state) {
  if (view === 'regole') return rulesForm(unit)
  const me = view === 'mie' ? personal(unit) : null
  if (view === 'mie' && !me) {
    return `<section><h2>Collega il tuo profilo demo</h2>
      <p>In Desiderata scegli il tuo nome una sola volta.</p>
      ${link(unit.id + '/calendario/0/desiderata', 'Apri Desiderata', 'calendar-days')}</section>`
  }
  if (!staff(unit).length) {
    return `<section>Aggiungi prima un medico al reparto.
      ${link(unit.id + '/personale', 'Apri Personale', 'users')}</section>`
  }
  const valid = day && /^\d{4}-\d{2}-\d{2}$/.test(day)
    && Number.isFinite(dayNumber(day)) && dayString(dayNumber(day)) === day
  const filter = valid ? link(unit.id + '/richieste/' + view,
    'Filtro del ' + day.split('-').reverse().join('/') + ' · Mostra tutte') : ''
  return filter + requestForm(unit, me, valid ? day : '') +
    (me ? personalBalances(unit, me) : '') +
    requestList(unit, me, state.months, state.filter, valid ? day : '')
}

export function requestsPage(unit, page, day, embedded = false) {
  const view = tabs.some(([k]) => k === page) ? page : 'reparto'
  const key = unit.id + '/richieste/' + view
  const state = views.get(key) || { months: 3, filter: 'all' }
  if (day) state.filter = 'all'
  views.set(key, state)
  const links = tabs.filter(([key]) => !doctor || key === 'mie').map(([k, title]) =>
    link(unit.id + '/richieste/' + k, title, '', view === k ? 'current' : ''))
  return `<div id="requests" data-view="${view}">
    ${embedded ? '' : `<div class="tabs">${links.join('')}</div>`}
    <small>Demo locale · Ruoli simulati · Solo dati fittizi</small>
    <div id="requestMessage" tabindex="-1" role="status"></div>
    ${content(unit, view, day, state)}
  </div>`
}

export function bindRequests(main, unit, render) {
  const root = main.querySelector('#requests')
  const view = root.dataset.view
  const mine = view === 'mie'
  const state = views.get(unit.id + '/richieste/' + view)
  const form = root.querySelector('#requestForm')
  const me = mine ? personal(unit) : null
  if (form) bindRequestForm(form, unit, me)
  const filters = root.querySelector('.requestFilters')
  if (filters) {
    filters.onchange = () => {
      state.filter = value(filters, 'filter')
      if (!mine) state.months = Number(value(filters, 'months'))
      updateList(root, unit, state)
    }
    updateList(root, unit, state)
    const queue = root.querySelector('#reviewQueue')
    const waiting = root.querySelectorAll('[data-state=pending], [data-state=agreed]')
    if (waiting.length) {
      queue.hidden = false
      queue.textContent = waiting.length + (mine ? ' in attesa ↓' : ' da valutare ↓')
      queue.onclick = () => {
        const filter = filters.querySelector('[name=filter]')
        filter.value = 'open'
        filters.onchange()
        filter.focus({ preventScroll: true })
        filters.scrollIntoView({ block: 'start' })
      }
    }
  }

  async function commit(action, target, done) {
    if (root.inert) return
    root.inert = true
    try {
      const result = await action()
      if (!root.isConnected) return
      if (target === form) state.filter = 'all'
      const top = window.scrollY
      render()
      const message = main.ownerDocument.getElementById('requestMessage')
      message.textContent = done || (target === form
        ? 'Richiesta inviata · ' + result : 'Esito aggiornato · ' + result)
      if (target.dataset.balance) {
        const panel = document.getElementById('balances')
        panel.open = true
        const saved = panel.querySelector(`[data-balance="${target.dataset.balance}"]`)
        saved.prepend(message)
      } else if (target.dataset.number) {
        const row = document.querySelector(`[data-number="${target.dataset.number}"]`)
        if (row && !row.hidden) row.prepend(message)
      }
      window.scrollTo(0, top)
      message.focus({ preventScroll: true })
      message.scrollIntoView({ block: 'nearest' })
    } catch (issue) {
      root.inert = false
      const message = root.querySelector('#requestMessage')
      target.prepend(message)
      message.classList.add('attention')
      message.textContent = issue.message
      message.focus()
    }
  }

  root.onsubmit = event => {
    event.preventDefault()
    const source = event.target
    if (source === form) {
      const data = readRequest(form, me)
      return commit(() => submitRequest(unit.id, data, mine), form)
    }
    if (source.id === 'requestPolicy') {
      return commit(() => savePolicy(unit.id, readPolicy(source)), source, 'Regole salvate')
    }
    if (source.dataset.balance) {
      const date = value(source, 'date')
      const amount = value(source, 'amount')
      commit(() => saveBalance(unit.id, source.dataset.balance, date, amount),
        source, 'Saldo aggiornato')
    }
  }
  root.onclick = event => {
    const button = event.target.closest('[data-do]')
    if (!button) return
    const action = button.dataset.do
    const row = button.closest('[data-number]')
    const number = Number(row.dataset.number)
    const inputs = Array.from(row.querySelectorAll('[name=grant]'))
    const days = inputs.filter(el => el.checked).map(el => el.value)
    const prompts = {
      approved: 'Confermi di aver ricevuto l’autorizzazione ufficiale?',
      revoked: 'Revocare questa voce e aggiornare la disponibilità?',
      withdrawn: 'Ritirare la richiesta?', declined: 'Rifiutare la richiesta?'
    }
    if (action === 'accept' && days.length && days.length < inputs.length) {
      prompts.accept = `Accogliere solo ${days.length} giorni su ${inputs.length}?`
    }
    if (prompts[action] && !confirm(prompts[action])) return
    commit(() => decide(unit.id, number, action, inputs.length ? days : undefined, mine), row)
  }
}
