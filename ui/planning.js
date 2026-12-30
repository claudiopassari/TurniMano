import { bySite } from './agenda.js'
import { rank } from '../database/posts.js'
import { review } from '../database/review.js'
import { decide } from '../database/requests.js'
import { reviewPanel } from './review.js'
import { wishes, entries, effectiveDays, live, preference, touches } from '../database/availability.js'
import { registry } from '../database/registry.js'
import { fullName, staff } from '../database/people.js'
import { slots, bookings, repeats } from '../database/agenda.js'
import { coverage, saveBooking, suitability, nearby } from '../database/coverage.js'
import { changeDate, toggleHoliday } from '../database/activities.js'
import { escape as esc, dateAt, format, link, panel } from './common.js'
import { select, input, value } from './fields.js'

export function dateKey(offset) {
  const d = dateAt(offset)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10)
}

export function visibleSlots(unit, offset, mine) {
  const day = dateKey(offset)
  const list = slots(unit, day).filter(s => bySite(unit,s))
  if (!mine) return list
  const me = staff(unit).find(p => p.mine)
  return list.filter(s => bookings(unit, s).some(b => b.person === me?.id))
}

function editor(unit, slot, gaps) {
  const ids = bookings(unit, slot).map(b => b.person)
  const people = staff(unit).filter(p => !ids.includes(p.id))
  const adjacent = nearby(unit, slot)
  const options = people.map(p => {
    const state = suitability(unit, slot, p, adjacent)
    const hint = state.errors[0] || wishes(unit, slot, p.id) || state.status
    const order = !gaps ? 0 : state.errors.length ? 9 : rank(gaps, p)
    const role = gaps && unit.profiles.find(r => r.id === p.profile)?.name
    return { order, id: p.id, text: [fullName(p), p.code, role, hint].filter(Boolean).join(' · ') }
  })
  options.sort((a,b) => a.order - b.order || a.text.localeCompare(b.text,'it'))
  const names = options.map(o => [o.id,o.text])
  const sources = [['reparto', 'Reparto'], ['direzione', 'Direzione']]
  return `<details>
    <summary>Assegna medico</summary>
    ${names.length ? `<form data-assign>
      ${select('Medico', 'doctor', [['', 'Scegli un medico'], ...names])}
      ${select('Disposizione di', 'source', sources)}
      <button>Assegna</button>
    </form>` : '<small>Nessun altro medico in elenco.</small>'}
  </details>`
}

function change(slot) {
  return `<details><summary>Varia solo questa data</summary>
    <form data-change>
      <div class="times">
        ${input('Inizio', 'from', slot.from, 'type="time" required')}
        ${input('Fine', 'to', slot.to, 'type="time" required')}
      </div>
      <div class="line"><button>Applica</button>
        <button type="button" class="light" data-skip>Salta data</button>
        ${slot.changed ? reset : ''}</div>
    </form></details>`
}

const reset = '<button type="button" class="light" data-reset>Ripristina serie</button>'

function detail(unit, slot, mine) {
  const task = unit.tasks.find(t => t.id === slot.task)
  const places = slot.sites.map(id => registry.sites.find(s => s.id === id).name)
  const status = coverage(unit, slot)
  const gaps = Object.entries(status.gaps || {}).map(([id,n]) =>
    esc(unit.profiles.find(p => p.id === Number(id))?.name) + ' × ' + n)
  const rows = bookings(unit, slot)
  const names = rows.map(b => {
    const person = staff(unit).find(p => p.id === b.person)
    const label = b.source === 'reparto' ? 'Reparto' : 'Direzione'
    const remove = `<button type="button" class="light"
      data-remove="${person.id}" data-source="${b.source}">Rimuovi</button>`
    return `<div class="line"><span>${esc(fullName(person))} · ${esc(person.code)}
        <small>${label}</small></span>${mine ? '' : remove}</div>`
  })
  const warnings = status.issues.map(text => `<small class="warn">${esc(text)}</small>`)
  const time = slot.from + ' – ' + slot.to + (slot.last !== slot.day ? ' (+1)' : '')
  const need = status.missing ? ' · Da coprire ' + status.missing : ''
  const night = slot.changed ? ' · Orario variato' : ''
  const auto = slot.rule.autonomy ? ' · Autonomi richiesti ' + slot.rule.autonomy : ''
  return `<article class="shift" data-key="${slot.key}"
    style="border-color:${task.color}">
    <strong>${time} · ${esc(places.join(' + '))}</strong>
    <div>${esc(slot.rule.code || task.code)} · ${esc(slot.rule.title || task.name)}${night}</div>
    <small>Copertura ${status.count} / ${slot.rule.min}${need}${auto}</small>
    ${gaps.length ? '<small class="warn">Mancano · ' + gaps.join(' · ') + '</small>' : ''}
    ${warnings.join('')}${names.join('')}
    ${mine ? '' : editor(unit, slot, status.gaps)}
    ${!mine && !rows.length ? change(slot) : ''}</article>`
}

function skipped(unit, day) {
  const lines = []
  for (const task of unit.tasks || []) {
    for (const rule of task.rules || []) {
      if (!bySite(unit, {sites: rule.sites || [rule.site]}) || !rule.changes?.[day]?.skip || !repeats(rule, day)) continue
      const site = registry.sites.find(s => s.id === rule.site)
      lines.push(`<div data-key="${day}/${task.id}/${rule.id}">
        <small>${esc(task.name)} · ${esc(site.name)} · ${rule.from} sospesa</small>
        ${reset}</div>`)
    }
  }
  return lines.join('')
}

export function daily(unit, offset, mine) {
  const day = dateKey(offset)
  const list = visibleSlots(unit, offset, mine)
  const details = list.map(s => detail(unit, s, mine)).join('')
  const empty = mine ? 'Nessun incarico per il tuo profilo demo.' :
    'Nessuna fascia programmata.'
  const fest = unit.holidays?.includes(day)
  const label = fest ? 'Togli festivo' : 'Segna festivo'
  const person = staff(unit).find(p => p.mine)
  const requests = entries(unit).filter(r => live(r) && (!mine || r.person === person?.id)
    && touches(r, effectiveDays(r), { day, task: r.task }))
  const absences = requests.filter(r => r.status === 'approved' && !preference(r.kind))
  const names = absences.map(r => {
    const p = staff(unit).find(p => p.id === r.person)
    const time = r.from ? ' · ' + r.from + '–' + r.to + (r.to < r.from ? ' (+1)' : '') : ''
    return esc(fullName(p)) + time
  })
  const target = unit.id + '/richieste/' + (mine ? 'mie/' : 'reparto/') + day
  return panel(format(offset), `<div id="daily" data-day="${day}">
    ${mine ? '' : reviewPanel(unit, review(unit, day, true))}
    <small>Prova locale · Nessuna pubblicazione o verifica normativa.</small>
    ${names.length ? `<small class="attention">Indisponibilità ·
      ${names.join(', ')}</small>` : ''}
    ${link(target, 'Richieste del giorno (' + requests.length + ')', 'clipboard-list')}
    ${details || '<p>' + empty + '</p>'}
    ${mine ? '' : skipped(unit, day)}
    <div class="line">
      ${link(unit.id + '/calendario/0' + (mine ? '/me' : ''), 'Oggi')}
      ${mine ? '' : `<button class="light" type="button" id="holiday">${label}</button>`}
    </div>
    ${!mine && !list.length ? link(unit.id + '/attivita', 'Configura attività') : ''}
    <div id="error" role="alert" tabindex="-1"></div></div>`)
}

export function bindPlanning(main, unit, render) {
  const root = main.querySelector('#daily')
  const day = root.dataset.day
  const error = root.querySelector('#error')
  // Su telefono la giornata si trova sotto la griglia del mese.
  main.querySelector('.days').onclick = e => {
    const link = e.target.closest('a')
    if (!link || !matchMedia('(max-width: 820px)').matches) return
    if (e.ctrlKey || e.metaKey || e.shiftKey) return
    const reveal = () => document.querySelector('#daily')?.parentElement
      .scrollIntoView({ block: 'start' })
    if (location.hash === link.hash) reveal()
    else window.addEventListener('hashchange', reveal, { once: true })
  }
  async function commit(action) {
    if (root.inert) return
    root.inert = true
    try {
      const result = await action()
      if (!root.isConnected) return
      const top = window.scrollY
      render()
      window.scrollTo(0, top)
      if (typeof result === 'string') {
        const updated = document.querySelector('#daily')
        const note = document.createElement('small')
        note.setAttribute('role', 'status')
        note.className = 'reviewResult'
        note.textContent = 'Richiesta aggiornata · ' + result
        updated.prepend(note)
        note.scrollIntoView({ block: 'nearest' })
      }
    } catch (issue) {
      root.inert = false
      error.textContent = issue.message
      error.focus()
    }
  }
  function vary(element, change) {
    const [, task, rule] = element.closest('[data-key]').dataset.key.split('/')
    commit(() => changeDate(unit.id, Number(task), Number(rule), day, change))
  }
  root.onsubmit = e => {
    e.preventDefault()
    const form = e.target
    if (form.matches('[data-change]')) {
      return vary(form, { from: value(form, 'from'), to: value(form, 'to') })
    }
    const key = form.closest('[data-key]').dataset.key
    const id = Number(value(form, 'doctor'))
    if (!id) {
      error.textContent = 'Scegli un medico.'
      form.elements.doctor.focus()
      return
    }
    commit(() => saveBooking(unit.id, key, id, value(form, 'source')))
  }
  root.onclick = e => {
    const el = e.target
    if (el.matches('[data-review]')) {
      const action = el.dataset.review
      const number = Number(el.closest('[data-pending]').dataset.pending)
      if (action === 'declined' && !confirm('Rifiutare questa richiesta?')) return
      return commit(() => decide(unit.id, number, action))
    }
    if (el.id === 'holiday') return commit(() => toggleHoliday(unit.id, day))
    if (el.matches('[data-reset]')) return vary(el, null)
    if (el.matches('[data-skip]')) return vary(el, { skip: true })
    if (!el.matches('[data-remove]')) return
    const key = el.closest('[data-key]').dataset.key
    const source = el.dataset.source
    const id = Number(el.dataset.remove)
    const person = staff(unit).find(p => p.id === id)
    if (!confirm('Rimuovere l’incarico di ' + fullName(person) + ' del ' + day + '?')) return
    if (source === 'direzione' && !confirm('Confermi la rettifica della direttiva?')) return
    commit(() => saveBooking(unit.id, key, id, source, true))
  }
}
