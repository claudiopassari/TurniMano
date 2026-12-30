import { dayNumber, dayString, weekday } from './agenda.js'
import { ensure } from './registry.js'

export const types = {
  off: 'Giorno libero', unavailable: 'Indisponibilità', holiday: 'Ferie',
  permit: 'Permesso', recovery: 'Recupero orario',
  prefer: 'Preferisco fare', avoid: 'Preferisco evitare'
}
// I tipi storici restano leggibili anche dopo il cambio del modulo.
export function requestTypes(unit) {
  if (!unit.posts) return types
  return { holiday: 'Ferie', unavailable: 'Indisponibilità',
    prefer: 'Attività · Voglio fare', avoid: 'Attività · Voglio evitare' }
}

export const priority = ['Ordinaria', 'Importante', 'Indispensabile']
export const official = ['holiday', 'permit', 'recovery']
export const preference = kind => ['prefer', 'avoid'].includes(kind)
export const entries = unit => unit.leave || []
export const live = r => ['pending', 'agreed', 'approved'].includes(r.status)
export const effectiveDays = r => r.status === 'pending' ? r.days : r.granted

export function policy(unit) {
  return {
    visibility: 'anonymous', preferences: false, auto: [], limits: {},
    ...unit.leavePolicy
  }
}

export function dates(start, end = start, weekdays = []) {
  const first = dayNumber(start)
  const last = dayNumber(end || start)
  ensure(Number.isInteger(first) && Number.isInteger(last) && first <= last,
    'Verifica le date della richiesta.')
  ensure(last - first < 366, 'Dividi i periodi superiori a 366 giorni.')
  const list = []
  for (let i = first; i <= last; i++) {
    const day = dayString(i)
    if (!weekdays.length || weekdays.includes(weekday(day))) list.push(day)
  }
  ensure(list.length, 'Nessun giorno selezionato nel periodo.')
  return list
}

// Intervalli civili semiaperti. Le fasce adiacenti non si sovrappongono.
const time = t => Number(t.slice(0, 2)) * 60 + Number(t.slice(3))

export function span(day, r) {
  const midnight = dayNumber(day) * 1440
  if (!r.from) return [midnight, midnight + 1440]
  const end = time(r.to) + (r.to <= r.from ? 1440 : 0)
  return [midnight + time(r.from), midnight + end]
}

export function touches(r, days, slot) {
  if (r.task && r.task !== slot.task) return false
  const [a, b] = span(slot.day, slot)
  return days.some(day => {
    const [c, d] = span(day, r)
    return c < b && a < d
  })
}

export function collisions(r, other) {
  return effectiveDays(other).some(day =>
    touches(r, r.days, { ...other, day }))
}

// Gli incarichi non dipendono mai dalla sola priorità o dall'ordine di invio.
export function unavailable(unit, slot, id) {
  return entries(unit).some(r => r.person === id && r.status === 'approved'
    && !preference(r.kind) && touches(r, r.granted, slot))
}

export function wishes(unit, slot, id) {
  if (!unit.leavePolicy?.preferences) return ''
  const match = entries(unit).find(r => r.person === id && r.status === 'approved'
    && preference(r.kind) && touches(r, r.granted, slot))
  if (!match) return ''
  return match.kind === 'prefer' ? 'Turno desiderato' : 'Preferisce evitare'
}

export function colleagues(unit, id, day) {
  const { visibility } = policy(unit)
  if (visibility === 'private') return null
  const people = new Set()
  for (const r of entries(unit)) {
    if (r.person === id || !live(r) || preference(r.kind)) continue
    if (touches(r, effectiveDays(r), { day })) people.add(r.person)
  }
  return visibility === 'shared' ? [...people] : people.size
}
