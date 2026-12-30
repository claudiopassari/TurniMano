import { dayNumber, dayString, slots, bookings } from './agenda.js'
import { types, entries, effectiveDays, live, touches, preference } from './availability.js'
import { outcome } from './requests.js'
import { review } from './review.js'
import { fullName } from './people.js'

export const labels = ['Da programmare', 'Desiderata originali', 'Coordinamento',
  'Consegna alla Direzione', 'Turni ricevuti', 'Riconciliazione',
  'Assegnazioni interne', 'Pubblicazione']

// Solo dati di calendario. Nessuna copia di foto, contatti o matricole.
function capture(state, u, month) {
  const rows = []
  const names = new Map(u.staff.map(p => [p.id, fullName(p)]))
  const conflicts = new Map()
  for (const r of entries(u)) {
    for (const day of (live(r) ? effectiveDays(r) : r.days)) {
      if (!day.startsWith(month)) continue
      if (!conflicts.has(day)) conflicts.set(day, review(u, day).conflicts)
      const alert = live(r) && conflicts.get(day).some(c =>
        !preference(r.kind) && touches(r, effectiveDays(r), c.slot))
      const time = r.from ? ' ' + r.from + '–' + r.to : ''
      rows.push({ day, person: r.person, name: names.get(r.person), alert,
        kind: 'wish', text: types[r.kind] +
          (r.task ? ' ' + u.tasks.find(t => t.id === r.task)?.name : '') + time + ' · ' + outcome(r) })
    }
  }
  for (let n = dayNumber(month + '-01'); dayString(n).startsWith(month); n++) {
    const day = dayString(n)
    for (const slot of slots(u, day)) {
      const task = u.tasks.find(t => t.id === slot.task)
      const sites = slot.sites.map(id => state.sites.find(s => s.id === id).name)
      for (const b of bookings(u, slot)) {
        rows.push({ day, person: b.person, name: names.get(b.person), kind: b.source,
          text: (slot.rule.title || task.name) + ' · ' + sites.join(' + ') + ' · ' + slot.from + '–' + slot.to })
      }
    }
  }
  return rows.sort((a, b) => a.day.localeCompare(b.day))
}

// Ricostruzione esplicitamente dimostrativa dei passaggi anteriori alla demo.
function example(u, final, stage, month) {
  const guards = final.filter(r => r.kind === 'direzione')
  const wishes = final.filter(r => r.kind === 'wish')
  const shifts = final.filter(r => r.kind !== 'wish')
  const rows = []
  if (month <= '2027-01' && guards.length >= 2) {
    const day = shifts.find(r => r.kind === 'reparto' &&
      !shifts.some(s => s.day === r.day && s.person === 1))?.day
    if (day) {
      for (const person of [1, 2]) {
        if (person === 2 && stage > 2) continue
        const status = stage === 1 ? 'Conflitto al CTO' :
          person === 2 ? 'Ritirato per coprire la sala' : 'Concordato'
        rows.push({ day, person, name: fullName(u.staff.find(p => p.id === person)),
          kind: 'wish', alert: stage === 1, text: 'Giorno libero · ' + status })
      }
    }
    const [a, b] = guards
    rows.push({ day: a.day, person: b.person, name: b.name, kind: 'wish',
      alert: stage === 4, text: 'Riposo notturno' +
        (stage === 4 ? ' · Guardia incompatibile' : stage >= 5 ? ' · Scambio risolto' : '') })
    if (stage === 4) {
      rows.push({ ...a, person: b.person, name: b.name, alert: true },
        { ...b, person: a.person, name: a.name }, ...guards.slice(2))
    } else if (stage >= 5) rows.push(...(stage >= 6 ? shifts : guards))
  } else {
    rows.push(...wishes.map(r => stage === 1
      ? { ...r, text: r.text.split(' · ')[0] + ' · Richiesta' } : r))
    if (stage >= 4) rows.push(...guards)
    if (stage >= 6) rows.push(...shifts.filter(r => r.kind !== 'direzione'))
  }
  return rows.sort((a, b) => a.day.localeCompare(b.day))
}

export function seedHistory(state) {
  const u = state.units[0]
  if (!u?.phases || u.timeline) return
  u.timeline = {}
  for (const [month, phase] of Object.entries(u.phases)) {
    const rows = capture(state, u, month)
    const versions = u.timeline[month] = []
    for (let stage = 1; stage <= phase; stage++) {
      versions.push({ stage, demo: stage < phase,
        rows: stage === phase ? rows : example(u, rows, stage, month) })
    }
  }
}

export function trackHistory(state) {
  const u = state.units[0]
  for (const request of entries(u)) {
    for (const day of request.days) u.phases[day.slice(0, 7)] ??= 0
  }
  for (const [month, stage] of Object.entries(u.phases)) {
    const versions = u.timeline[month] ??= []
    const last = versions.at(-1)
    const rows = capture(state, u, month)
    if (last?.stage === stage && JSON.stringify(last.rows) === JSON.stringify(rows)) continue
    const previous = last?.stage || 0
    for (let i = previous + 1; i < stage; i++) {
      versions.push({ stage: i, demo: true, rows: example(u, rows, i, month) })
    }
    versions.push({ stage, rows, revision: state.revision + 1 })
  }
}
