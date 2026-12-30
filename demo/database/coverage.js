import { accepts, vacancies } from './posts.js'
import { unavailable } from './availability.js'
import { ensure } from './registry.js'
import { staff, active, statusAt, siteAt, editUnit } from './people.js'
import { dayNumber, dayString, slots, bookings } from './agenda.js'
import { pair } from './activities.js'

function minutes(day, time) {
  const [hours, mins] = time.split(':').map(Number)
  return dayNumber(day) * 1440 + hours * 60 + mins
}

function conflict(unit, slot, other) {
  const a = minutes(slot.day, slot.from)
  const b = minutes(slot.last, slot.to)
  const c = minutes(other.day, other.from)
  const d = minutes(other.last, other.to)
  const gap = Math.max(a - d, c - b)
  const same = slot.sites.some(id => other.sites.includes(id))
  if (gap < 0) {
    if (!same) return 'Presenza simultanea in sedi diverse'
    if (!unit.compatible?.[pair(slot.task, other.task)]) return 'Sovrapposizione'
  }
  if (!same && gap >= 0 && gap < unit.travel?.[pair(slot.site, other.site)]) {
    return 'Trasferimento troppo breve'
  }
}

export function nearby(unit, slot) {
  // Controlla anche le notti del giorno prima e del mese successivo.
  const list = []
  for (let i = -2; i <= 2; i++) {
    for (const other of slots(unit, dayString(dayNumber(slot.day) + i))) {
      if (other.key !== slot.key && bookings(unit, other).length) list.push(other)
    }
  }
  return list
}

export function suitability(unit, slot, person, others = nearby(unit, slot)) {
  const task = unit.tasks.find(t => t.id === slot.task)
  const dates = [slot.day]
  if (slot.last !== slot.day && slot.to !== '00:00') dates.push(slot.last)
  const errors = []
  const absent = unavailable(unit, slot, person.id)
  if (absent) errors.push('Indisponibilità confermata')
  if (dates.some(d => !active(person, d))) errors.push('Fuori organico')
  if (!slot.sites.some(site => dates.every(d => siteAt(person, site, d) !== 'Esclusa'))) {
    errors.push('Sede esclusa')
  }
  if (slot.rule.needs && !accepts(slot.rule.needs, person.profile)) {
    errors.push("Qualifica non prevista")
  }
  if (slot.rule.profile && slot.rule.profile !== person.profile) {
    errors.push('Qualifica non prevista')
  }
  const states = dates.map(d => statusAt(unit, person, task, d))
  if (states.includes('Non abilitato')) errors.push('Non abilitato')
  if (task.explicit && states.includes('Da verificare')) {
    errors.push('Abilitazione da verificare')
  }
  for (const other of others) {
    if (!bookings(unit, other).some(b => b.person === person.id)) continue
    const issue = conflict(unit, slot, other)
    if (issue) errors.push(issue + ' · ' + other.day + ' ' + other.from)
  }
  return {
    errors, absent, autonomous: states.every(s => s === 'Autonomo'),
    trainee: states.includes('Solo in affiancamento'),
    status: [...new Set(states)].join(' / ')
  }
}

export function coverage(unit, slot, list = bookings(unit, slot)) {
  const task = unit.tasks.find(t => t.id === slot.task)
  const issues = []
  const others = nearby(unit, slot)
  let autonomous = 0
  let trainees = 0
  let absent = 0
  const eligible = []
  const ids = new Set(list.map(b => b.person))
  for (const id of ids) {
    const p = staff(unit).find(p => p.id === id)
    const result = suitability(unit, slot, p, others)
    if (!result.errors.length) eligible.push(p)
    if (result.absent) absent++
    else {
      if (result.autonomous) autonomous++
      if (result.trainee) trainees++
    }
    for (const error of result.errors) issues.push(p.code + ' · ' + error)
  }
  const { min, max, autonomy } = slot.rule
  if (max && ids.size - absent > max) issues.push('Superato il massimo di presenze')
  if (trainees && !autonomous) issues.push('Affiancamento senza autonomo')
  if (slot.rule.needs) {
    const { gaps, missing } = vacancies(slot.rule.needs, eligible)
    return { count: eligible.length, missing, issues, autonomous, gaps }
  }
  const count = ids.size - absent - (task.countTrainees ? 0 : trainees)
  const missing = Math.max(0, min - count, autonomy - autonomous)
  return { count, missing, issues, autonomous }
}

export function saveBooking(id, key, person, source, remove = false) {
  return editUnit(id, unit => {
    const day = key.split('/')[0]
    const slot = slots(unit, day).find(s => s.key === key)
    ensure(slot && staff(unit).some(p => p.id === person), 'Dati non disponibili.')
    unit.bookings ??= {}
    const rows = bookings(unit, slot)
    const existing = rows.find(b => b.person === person)
    const record = { person, source, site: slot.site, from: slot.from, to: slot.to }
    ensure(remove ? existing : !existing, 'Controlla le assegnazioni esistenti.')
    const next = remove ? rows.filter(b => b !== existing) : [...rows, record]
    // Una direttiva è riportata anche se genera un avviso.
    if (!remove && source === 'reparto') {
      const doctor = staff(unit).find(p => p.id === person)
      const result = suitability(unit, slot, doctor)
      ensure(!result.errors.length, result.errors.join(' · '))
      const attending = next.filter(b => !unavailable(unit, slot, b.person))
      ensure(!slot.rule.max || attending.length <= slot.rule.max, 'Massimo raggiunto.')
      ensure(!result.trainee || coverage(unit, slot, next).autonomous,
        'Assegna prima un autonomo per l’intera fascia.')
    }
    if (remove && existing.source === 'reparto') {
      const problem = 'Affiancamento senza autonomo'
      ensure(!coverage(unit, slot, next).issues.includes(problem)
        || coverage(unit, slot, rows).issues.includes(problem),
      'Mantieni un autonomo durante l’affiancamento.')
    }
    unit.bookings[key] = next
    unit.bookingHistory ??= []
    unit.bookingHistory.push({
      key, remove, record: existing || record, date: new Date().toISOString()
    })
  })
}
