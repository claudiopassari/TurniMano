import { simultaneous } from './concurrent.js'
import { dayNumber, dayString, slots, bookings } from './agenda.js'
import { editUnit, staff, active } from './people.js'
import { ensure } from './registry.js'
import { history } from './balances.js'
import { capacity, risks } from './requests.js'
import {
  entries, live, effectiveDays, touches, preference
} from './availability.js'

// Il profilo di prova è unico per reparto come nella scheda personale.
export function chooseProfile(id, person) {
  return editUnit(id, unit => {
    ensure(staff(unit).some(p => p.id === person), 'Profilo non disponibile.')
    for (const p of staff(unit)) p.mine = p.id === person
  })
}

export function onDate(unit, day, person) {
  return entries(unit).filter(r => (person == null || r.person === person)
    && live(r) && touches(r, effectiveDays(r), { day, task: r.task }))
}

function affectedSlots(unit, day, requests) {
  const overnight = requests.some(r => r.to && r.to < r.from)
  const base = dayNumber(day)
  const found = []
  // Comprende la notte precedente e i permessi a cavallo della mezzanotte.
  for (let i = -1; i <= (overnight ? 1 : 0); i++) {
    for (const slot of slots(unit, dayString(base + i))) {
      const match = r => touches(r, effectiveDays(r), slot)
      if (!requests.some(match)) continue
      const overlaps = entries(unit).filter(r =>
        live(r) && !preference(r.kind) && match(r))
      found.push({ slot, overlaps })
    }
  }
  return found
}

function forecast(unit, shifts, skip) {
  const result = []
  const joint = new Map()
  for (const { slot, overlaps } of shifts) {
    const absent = new Set(overlaps.filter(r => r !== skip).map(r => r.person))
    const assigned = bookings(unit, slot).filter(b => absent.has(b.person))
    const estimate = capacity(unit, slot, absent)
    if (!estimate.short && slot.rule.needs) {
      if (!joint.has(slot.day)) joint.set(slot.day, simultaneous(unit,slot.day,null,skip))
      const issue = joint.get(slot.day).find(c => c.keys.includes(slot.key))
      if (issue) Object.assign(estimate, { short: true, joint: issue, missing: issue.missing })
    }
    if (estimate.short || assigned.length) {
      result.push({ slot, assigned, ...estimate })
    }
  }
  return result
}

export function review(unit, day, details = false) {
  const rows = onDate(unit, day)
  const absences = rows.filter(r => !preference(r.kind))
  const shifts = absences.length ? affectedSlots(unit, day, absences) : []
  const conflicts = forecast(unit, shifts)
  const missingData = absences.some(r => !shifts.some(s => s.overlaps.includes(r)))
  const options = details && conflicts.length
    ? suggest(unit, shifts, conflicts, absences) : []
  return { rows, conflicts, missingData, options }
}

// Simula una sola decisione per volta. Nessuna modifica alle richieste.
// A parità di effetto tutela rifiuti pregressi e giorni concessi.
function suggest(unit, shifts, conflicts, absences) {
  const options = []
  for (const r of absences) {
    if (r.status !== 'pending') continue
    const after = forecast(unit, shifts, r)
    const remaining = new Map(after.map(c => [c.slot.key, c]))
    let gain = 0
    for (const c of conflicts) {
      const next = remaining.get(c.slot.key)
      gain += c.missing - (next?.missing || 0)
      if (!c.short && !c.alternatives.length) {
        gain += c.assigned.length - (next?.assigned.length || 0)
      }
    }
    if (gain <= 0) continue
    const h = history(unit, r.person, 3)
    options.push({ r, gain, h, resolves: !after.length })
  }
  const compare = (a, b) => Number(b.resolves) - Number(a.resolves)
    || b.gain - a.gain
    || a.h.declined - b.h.declined || b.h.granted - a.h.granted
  options.sort(compare)
  return options.filter(o => !compare(o, options[0]))
}

// Proponi solo giorni vicini già configurati. Non spostare mai una richiesta.
export function alternativeDay(unit, r) {
  if (r.days.length !== 1 || !['off', 'holiday'].includes(r.kind)) return ''
  const person = staff(unit).find(p => p.id === r.person)
  for (let i = 1; i <= 7; i++) {
    const day = dayString(dayNumber(r.days[0]) + i)
    if (!active(person, day) || onDate(unit, day, person.id).length) continue
    const proposal = { ...r, days: [day] }
    if (!affectedSlots(unit, day, [proposal]).length) continue
    if (!risks(unit, proposal).length) return day
  }
  return ''
}
