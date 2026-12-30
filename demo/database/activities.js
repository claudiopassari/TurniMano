import { ensure, key } from './registry.js'
import { editUnit } from './people.js'
import { dayNumber, protectedDate, slots } from './agenda.js'

export const pair = (a, b) => [a, b].sort((x, y) => x - y).join('-')

export function checkClock(from, to) {
  const valid = /^([01]\d|2[0-3]):[0-5]\d$/
  ensure(valid.test(from) && valid.test(to) && from !== to,
    'Indica due orari diversi. Una fine anticipata indica il giorno dopo.')
}

function validate(unit, task) {
  const others = (unit.tasks || []).filter(t => t.id !== task.id)
  ensure(key(task.name) && !others.some(t => key(t.name) === key(task.name)),
    'Nome attività mancante o già in uso.')
  ensure(key(task.code) && !others.some(t => key(t.code || '') === key(task.code)),
    'Inserisci una sigla diversa per ogni attività.')
  ensure(task.sites.length, 'Seleziona almeno una sede.')
  if (task.needs) {
    ensure(Object.values(task.needs).every(n => Number.isInteger(n) && n >= 0)
      && Object.values(task.needs).some(n => n > 0), 'Indica almeno una persona.')
    const weekly = task.rules.filter(r => !r.archived)
    ensure(weekly.length, 'Aggiungi almeno un turno.')
    const intervals = []
    const minutes = t => Number(t.slice(0,2)) * 60 + Number(t.slice(3))
    for (const r of weekly) {
      for (const d of r.days) {
        const a = 1440 * d + minutes(r.from)
        const b = 1440 * (d + (r.to < r.from ? 1 : 0)) + minutes(r.to)
        ensure(!intervals.some(([x,y]) => [-10080,0,10080].some(k =>
          a < y + k && x + k < b)), 'Turni sovrapposti. Controlla giorni e orari.')
        intervals.push([a,b])
      }
    }
  }
  const seen = new Set()
  for (const r of task.rules) {
    checkClock(r.from, r.to)
    ensure(!r.end || r.start <= r.end, 'Controlla le date della serie.')
    ensure(Number.isFinite(dayNumber(r.start)), 'Indica la prima data.')
    if (['week', 'two'].includes(r.repeat)) {
      ensure(r.days.length, 'Seleziona almeno un giorno della settimana.')
    }
    for (const p of r.pauses) {
      ensure(p.start && p.end && p.start <= p.end, 'Controlla la sospensione.')
    }
    ensure(r.min >= 1 && (!r.max || r.max >= r.min),
      'Il massimo deve essere almeno pari al minimo.')
    ensure(!r.max || r.autonomy <= r.max,
      'Gli autonomi richiesti superano il massimo.')
    const signature = [r.site, r.start, r.end, r.repeat, r.days,
      r.from, r.to, r.festival].join('|')
    ensure(!seen.has(signature), 'Fascia duplicata nella stessa sede.')
    seen.add(signature)
  }
}

function record(unit) {
  const date = protectedDate(unit)
  ensure(!date, 'Modifica non salvata. Sono presenti assegnazioni il ' + date + '.')
  unit.activityHistory ??= []
  unit.activityHistory.push({
    date: new Date().toISOString(), tasks: unit.tasks, travel: unit.travel,
    compatible: unit.compatible, holidays: unit.holidays
  })
}

export function saveActivity(id, task, compatible) {
  return editUnit(id, unit => {
    unit.tasks ??= []
    const old = unit.tasks.find(t => t.id === task.id)
    ensure(!task.id || old, 'Attività non disponibile.')
    validate(unit, task)
    if (old) Object.assign(old, task)
    else {
      task.id = Math.max(0, ...unit.tasks.map(t => t.id)) + 1
      unit.tasks.push(task)
    }
    unit.compatible ??= {}
    for (const other of unit.tasks) {
      if (other.id === task.id) continue
      unit.compatible[pair(task.id, other.id)] = compatible.includes(other.id)
    }
    record(unit)
  })
}

export function saveTravel(id, travel) {
  return editUnit(id, unit => {
    unit.travel = travel
    record(unit)
  })
}

export function toggleHoliday(id, day) {
  return editUnit(id, unit => {
    const days = new Set(unit.holidays)
    if (days.has(day)) days.delete(day)
    else days.add(day)
    unit.holidays = Array.from(days)
    record(unit)
  })
}

export function changeDate(id, taskId, ruleId, day, change) {
  return editUnit(id, unit => {
    const task = unit.tasks.find(t => t.id === taskId)
    const rule = task.rules.find(r => r.id === ruleId)
    rule.changes ??= {}
    if (!change) delete rule.changes[day]
    else {
      if (!change.skip) checkClock(change.from, change.to)
      rule.changes[day] = change
    }
    const daily = slots(unit, day).filter(s =>
      s.site === rule.site && s.task === taskId)
    const times = daily.map(s => s.from + s.to)
    ensure(times.length === new Set(times).size, 'Questa fascia esiste già.')
    record(unit)
  })
}
