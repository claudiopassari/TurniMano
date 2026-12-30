import { alternativeDay } from '../database/review.js'
import { registry } from '../database/registry.js'
import { fullName, staff } from '../database/people.js'
import { history } from '../database/balances.js'
import { outcome } from '../database/requests.js'
import { preference, policy, types, official } from '../database/availability.js'
import { escape as esc } from './common.js'

const name = (unit, id) => {
  const p = staff(unit).find(p => p.id === id)
  return esc(fullName(p)) + ' · ' + esc(p.code)
}

function warning(unit, risk) {
  const { slot, count, assigned, alternatives, missing } = risk
  const sites = slot.sites.map(id => registry.sites.find(s => s.id === id).name)
  const task = unit.tasks.find(t => t.id === slot.task)
  const date = slot.day.slice(5).split('-').reverse().join('/')
  const title = [date, slot.from + '–' + slot.to, slot.rule.code || task.code, sites.join(' + ')]
  const detail = []
  if (risk.joint) detail.push('Turni simultanei · Posti scoperti nel gruppo ' + missing)
  else if (missing) {
    detail.push(`Disponibili ${count} su ${slot.rule.min} richiesti`)
    for (const [id,n] of Object.entries(risk.gaps || {})) {
      detail.push(esc(unit.profiles.find(p => p.id === Number(id))?.name) + ' · Mancano ' + n)
    }
    if (risk.need > risk.autonomous) {
      detail.push(`Autonomi ${risk.autonomous} su ${risk.need}`)
    }
  }
  if (assigned.length) {
    detail.push('Già in turno · ' + assigned.map(b => name(unit, b.person)).join(', '))
    const list = alternatives.slice(0, 3).map(a => name(unit, a.person.id))
    if (list.length) detail.push('Possibili sostituti · ' + list.join(', '))
  }
  return `<strong>${esc(title.join(' · '))}</strong>
    ${detail.map(t => `<small>${t}</small>`).join('')}`
}

function advice(unit, report) {
  const { conflicts, options, missingData } = report
  const unknown = missingData
    ? '<small>Copertura da verificare · Mancano fasce per alcune richieste.</small>' : ''
  if (!conflicts.length) return unknown
  let tip = 'Verifica le assegnazioni o concorda un’altra data.'
  if (options.length) {
    const names = options.map(o => name(unit, o.r.person))
    const result = options[0].resolves ? 'risolvere' : 'ridurre'
    const choice = names.length === 1 ? names[0] : 'uno tra ' + names.join(', ')
    const date = names.length === 1 ? alternativeDay(unit, options[0].r) : ''
    const when = date ? 'il ' + date.split('-').reverse().join('/') : 'un’altra data'
    tip = `Per ${result} il conflitto, valuta ${when} con ${choice}.`
    tip += names.length > 1 ? ' A parità decidi tu.'
      : ' Stima per fascia e storico di tre mesi.'
  }
  return `<div class="attention" data-risk>
    <b>Se si accolgono tutte le richieste</b>
    ${conflicts.map(c => warning(unit, c)).join('')}
    <div>${tip}</div></div>${unknown}`
}

function decision(unit, r) {
  if (r.status !== 'pending') return ''
  if (r.days.length > 1) return '<small>Valuta il periodo in Richieste del giorno.</small>'
  const blocked = preference(r.kind) && !policy(unit).preferences
  const label = official.includes(r.kind) ? 'Concorda' : 'Accogli'
  return `<div class="requestActions" data-pending="${r.id}">
      ${blocked ? '<small>Preferenza sospesa</small>'
        : `<button data-review="accept">${label}</button>`}
      <button class="light" data-review="declined">Rifiuta</button>
    </div>`
}

export function description(unit, r) {
  const task = unit.tasks?.find(t => t.id === r.task)
  const label = preference(r.kind) && !task
    ? (r.kind === 'prefer' ? 'Preferisco lavorare' : 'Preferisco riposare')
    : types[r.kind]
  const hours = r.from ? ` · ${r.from}–${r.to}${r.to < r.from ? ' (+1)' : ''}` : ''
  return esc(label + (task ? ' · ' + task.name : '') + hours)
}

export function reviewPanel(unit, report) {
  if (!report.rows.length) return ''
  const cards = report.rows.map(r => {
    const h = history(unit, r.person, 3)
    const stats = `3 mesi · ${h.declined} rifiuti · ${h.granted} giorni accolti`
    return `<div class="reviewRow">
      <strong>${name(unit, r.person)}</strong>
      <div>${description(unit, r)} · ${outcome(r)}</div>
      <small>${r.level} · ${stats}</small>
      ${decision(unit, r)}
    </div>`
  })
  return `<div class="reviewList">
    <strong>Desiderata · ${cards.length}</strong>
    ${advice(unit, report)}${cards.join('')}
  </div>`
}
