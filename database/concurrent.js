import { dayNumber, dayString, slots } from './agenda.js'
import { entries, effectiveDays, live, preference, span, touches } from './availability.js'
import { nearby, suitability } from './coverage.js'
import { pair } from './activities.js'

// Per ogni posto cerca un medico distinto. Un medico già scelto può essere
// spostato su un altro posto se così si completa l'équipe.
function deficit(group) {
  const assigned = new Map()
  function place(options, seen) {
    for (const id of options) {
      if (seen.has(id)) continue
      seen.add(id)
      if (!assigned.has(id) || place(assigned.get(id), seen)) {
        assigned.set(id, options)
        return true
      }
    }
    return false
  }
  let missing = 0
  for (const { seats } of group) {
    for (const seat of seats) if (!place(seat, new Set())) missing++
  }
  return missing
}

function seats(unit, slot, absences) {
  const absent = new Set(absences.filter(r => touches(r, effectiveDays(r), slot))
    .map(r => r.person))
  const others = nearby(unit, slot)
  const people = unit.staff.filter(p => !absent.has(p.id) &&
    !suitability(unit, slot, p, others).errors.length)
  return Object.entries(slot.rule.needs).flatMap(([role, count]) => {
    const ids = people.filter(p => p.profile === Number(role) ||
      role === '2' && p.profile === 1).map(p => p.id)
    return Array(count).fill(ids)
  })
}

// Stima puntuale delle attività esclusive. Le coppie condivisibili non
// richiedono necessariamente due persone e restano da verificare a mano.
export function simultaneous(unit, day, extra, skip) {
  if (!unit.posts) return []
  const absences = entries(unit).filter(r => r !== skip && live(r) && !preference(r.kind))
  if (extra && !absences.includes(extra)) absences.push(extra)
  const first = dayNumber(day)
  const list = [-1,0,1].flatMap(d => slots(unit,dayString(first + d)))
    .filter(s => s.rule.needs).map(slot => {
      const [a,b] = span(slot.day,slot)
      return { slot, a, b }
    })
  const results = []
  const seen = new Set()
  for (const start of new Set(list.map(s => s.a))) {
    const group = list.filter(s => s.a <= start && start < s.b)
    if (group.length < 2 || !group.some(s => s.slot.day === day)) continue
    const exclusive = group.filter(({slot}) => !group.some(({slot: other}) =>
      other !== slot && unit.compatible?.[pair(slot.task,other.task)] &&
      slot.sites.some(id => other.sites.includes(id))))
    if (exclusive.length < 2) continue
    const key = exclusive.map(s => s.slot.key).join('|')
    if (seen.has(key)) continue
    seen.add(key)
    for (const row of exclusive) row.seats ??= seats(unit,row.slot,absences)
    const missing = deficit(exclusive)
    if (!missing) continue
    // Ometti le fasce che non contribuiscono alla scopertura.
    const involved = exclusive.filter(s =>
      deficit(exclusive.filter(other => other !== s)) < missing)
    if (involved.length < 2) continue
    results.push({ missing, keys: involved.map(r => r.slot.key) })
  }
  return results
}
