import { entries, live, effectiveDays, policy, preference, touches } from '../database/availability.js'
import { dayNumber, dayString, slots, bookings } from '../database/agenda.js'
import { active, siteAt, statusAt, editUnit, fullName } from '../database/people.js'
import { accepts } from '../database/posts.js'
import { review } from '../database/review.js'
import { balance } from '../database/balances.js'
import { decide } from '../database/requests.js'

import { today } from '../database/registry.js'
import { doctor } from './role.js'
import { escape as esc, link } from './common.js'

function workload(u, person, day) {
  const holidays = entries(u).filter(r => r.person === person && r.kind === 'holiday' && live(r))
  const days = new Set(holidays.flatMap(effectiveDays))
  const month = [...days].filter(d => d.startsWith(day.slice(0,7))).length
  const remain = balance(u,person,'holiday').remaining
  const n = dayNumber(day)
  let run = 0, nights = 0, shifts = 0
  if (days.has(day)) {
    run = 1
    for (const step of [-1,1]) {
      for (let i = n + step; days.has(dayString(i)); i += step) run++
    }
  }
  for (let i = n - 7; i < n; i++) {
    for (const s of slots(u,dayString(i))) {
      if (!bookings(u,s).some(b => b.person === person)) continue
      shifts++
      if (s.last !== s.day && s.to !== '00:00') nights++
    }
  }
  return `<small>Ferie nel mese · ${month} gg · ${run} consecutivi · Residuo ${remain ?? 'n.d.'}
    <br>7 giorni precedenti · ${shifts} turni registrati · ${nights} notturni</small>`
}

function related(u, r, conflict) {
  const { slot } = conflict
  if (!touches(r,effectiveDays(r),slot)) return false
  if (conflict.assigned.some(b => b.person === r.person)) return true
  const p = u.staff.find(p => p.id === r.person)
  const task = u.tasks.find(t => t.id === slot.task)
  return active(p,slot.day) && (!slot.rule.needs || accepts(slot.rule.needs,p.profile))
    && slot.sites.some(site => siteAt(p,site,slot.day) !== 'Esclusa')
    && statusAt(u,p,task,slot.day) !== 'Non abilitato'
}

// I colleghi vedono solo le persone coinvolte, senza causali né saldi.
export function alerts(u) {
  const me = u.staff.find(p => p.mine)
  const days = new Set()
  for (const r of entries(u)) {
    if (!live(r) || preference(r.kind) || (doctor && r.person !== me?.id)) continue
    for (const d of effectiveDays(r)) if ((u.phases[d.slice(0,7)] || 1) === 1) days.add(d)
  }
  const lines = []
  for (const day of [...days].sort()) {
    const { conflicts } = review(u,day)
    const involved = entries(u).filter(r => live(r) && !preference(r.kind) &&
      conflicts.some(c => related(u,r,c)))
    if (!involved.length || doctor && !involved.some(r => r.person === me?.id)) continue
    const tasks = new Set(conflicts.map(c => u.tasks.find(t => t.id === c.slot.task).name))
    const ids = new Set(involved.map(r => r.person))
    const shared = policy(u).visibility === 'shared'
    const names = u.staff.filter(p => ids.has(p.id) && (!doctor || !p.mine))
    const where = [...tasks].map(esc).join(', ')
    const colleagues = shared && names.length ? 'Con ' + names.map(p => esc(fullName(p))).join(', ') : ''
    const ask = u.referrals?.[day]?.some(id => involved.some(r => r.id === id))
    const deadline = u.deadlines?.[day.slice(0,7)]
    const due = deadline && today() >= deadline
    const own = involved.find(r => r.person === me?.id && r.status === 'pending' &&
      r.days.includes(day))
    const action = ask || due ? '<strong>In valutazione al responsabile</strong>' :
      doctor ? `<button data-ask="${day}" class="light">Chiedi al responsabile</button>` : 'Accordo tra colleghi'
    const contact = shared && names.length ? link(u.id + '/colleghi','Recapiti') : ''
    const withdraw = own ? `<button data-withdraw="${own.id}" class="light">Ritira richiesta${own.days.length > 1 ? ' intera' : ''}</button>` : ''
    const cards = doctor ? `<small>${colleagues}</small><div class="line">${contact}${withdraw}</div>`
      : names.map(p => `<div><b>${esc(fullName(p))}</b>${workload(u,p.id,day)}</div>`).join('') +
        link(u.id + '/richieste/reparto/' + day,'Valuta richieste')
    lines.push(`<article data-conflict-day="${day}"><b>${day.split('-').reverse().join('/')} · ${where}</b>
      <small>Copertura a rischio se si accolgono tutte le richieste.</small>
      ${cards}${action}</article>`)
  }
  return lines.length ? `<details class="attention">
    <summary>Criticità da risolvere · ${lines.length}</summary>${lines.join('')}</details>` : ''
}

export function deadline(u, key) {
  if (doctor) return ''
  return `<details><summary>Scadenza per gli accordi</summary>
    <form id="handover" data-key="${key}">
      <label>Dal giorno indicato le criticità del mese passano al responsabile
        <input type="date" name="limit" value="${u.deadlines?.[key] || ''}"></label>
      <small>Data simulata di oggi · ${today().split('-').reverse().join('/')}</small>
      <button>Salva scadenza</button><small role="alert"></small>
    </form></details>`
}

export function bindAlerts(main, u, render) {
  const box = main.querySelector('#issues')
  if (!box) return
  const form = main.querySelector('#handover')
  if (form && !doctor) form.onsubmit = async e => {
    e.preventDefault()
    try {
      await editUnit(u.id, item => {
        item.deadlines ??= {}
        item.deadlines[form.dataset.key] = form.elements.limit.value
      })
      render()
    } catch (error) { form.querySelector('[role=alert]').textContent = error.message }
  }
  box.onclick = async e => {
    const { ask, withdraw } = e.target.dataset
    if (!doctor || !(ask || withdraw)) return
    if (withdraw && !confirm('Ritirare la richiesta per tutte le date incluse?')) return
    box.inert = true
    try {
      if (withdraw) await decide(u.id,Number(withdraw),'withdrawn',undefined,true)
      else await editUnit(u.id, item => {
        item.referrals ??= {}
        item.referrals[ask] = entries(item).filter(r => live(r) && r.days.includes(ask) &&
          !preference(r.kind)).map(r => r.id)
      })
      render()
      const next = document.querySelector('#issues details')
      if (next) next.open = true
    } catch (error) {
      box.inert = false
      box.append(error.message)
    }
  }
}
