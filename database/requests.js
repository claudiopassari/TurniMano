import { simultaneous } from './concurrent.js'
import { vacancies, rank } from './posts.js'
import { ensure, today } from './registry.js'
import { editUnit, staff } from './people.js'
import { bookings, dayNumber, dayString, slots } from './agenda.js'
import { suitability, nearby } from './coverage.js'
import { checkClock } from './activities.js'
import {
  dates, effectiveDays, entries, live, official, policy, preference,
  priority, requestTypes, touches, collisions
} from './availability.js'

export const states = {
  pending: 'In attesa', agreed: 'Accordo interno', approved: 'Accolta',
  declined: 'Rifiutata', withdrawn: 'Ritirata', revoked: 'Revocata'
}

export function outcome(r) {
  const part = r.granted.length && r.granted.length < r.days.length
  const label = r.status === 'approved' && official.includes(r.kind)
    ? 'Autorizzata' : states[r.status]
  return part && live(r) ? label + ' in parte' : label
}

function limitCheck(unit, r) {
  const cap = policy(unit).limits[r.level]
  if (!cap) return
  const same = entries(unit).filter(x => x.person === r.person && live(x)
    && x.level === r.level)
  for (const month of new Set(r.days.map(d => d.slice(0, 7)))) {
    const n = same.filter(x => effectiveDays(x).some(d => d.startsWith(month))).length
    ensure(n < cap, 'Limite mensile raggiunto per questa priorità. Cambia priorità.')
  }
}

export function prepare(unit, data) {
  const { person, kind, start, end, weekdays, level } = data
  ensure(staff(unit).some(p => p.id === person), 'Scegli un medico.')
  ensure(Object.hasOwn(requestTypes(unit), kind), 'Tipo di richiesta non disponibile.')
  ensure(priority.includes(level), 'Verifica la priorità.')
  const pref = preference(kind)
  if (pref) {
    ensure(policy(unit).preferences, 'Preferenze disattivate nel reparto.')
    ensure((!unit.posts && data.task === 0) || unit.tasks?.some(t => t.id === data.task), 'Seleziona un’attività.')
  }
  const task = pref ? data.task : 0
  const timed = kind !== 'holiday' && (data.from || data.to ||
    ['permit', 'recovery'].includes(kind))
  const from = timed ? data.from : ''
  const to = timed ? data.to : ''
  if (timed) checkClock(from, to)
  const days = dates(start, end, weekdays)
  const r = { person, kind, task, days, from, to, level,
    status: 'pending', granted: [], created: today(), history: [] }
  if (!unit.posts) limitCheck(unit, r)
  const conflict = entries(unit).some(other => {
    if (!live(other) || other.person !== person) return false
    const sameGroup = preference(other.kind) === pref
    const wantsWork = kind === 'prefer' || other.kind === 'prefer'
    if (!sameGroup && !wantsWork) return false
    // Una preferenza di lavoro è incompatibile con un'assenza sovrapposta.
    return collisions(sameGroup ? r : { ...r, task: 0 }, other)
  })
  ensure(!conflict, 'Esiste già una richiesta sovrapposta. Verifica le date.')
  return r
}

function affected(unit, r) {
  const range = new Set()
  for (const day of effectiveDays(r)) {
    const n = dayNumber(day)
    range.add(dayString(n - 1))
    range.add(day)
    if (r.from && r.to < r.from) range.add(dayString(n + 1))
  }
  return [...range].flatMap(d => slots(unit, d))
    .filter(s => touches(r, effectiveDays(r), s))
}

// Stima per singola fascia, senza assegnazioni automatiche o graduatorie.
export function risks(unit, r) {
  if (preference(r.kind) || !live(r)) return []
  const result = []
  const joint = new Map()
  for (const slot of affected(unit, r)) {
    const ids = bookings(unit, slot).map(b => b.person)
    const absent = new Set([r.person])
    for (const x of entries(unit)) {
      if (live(x) && !preference(x.kind) && touches(x, effectiveDays(x), slot)) {
        absent.add(x.person)
      }
    }
    const estimate = capacity(unit, slot, absent)
    if (!estimate.short && slot.rule.needs) {
      if (!joint.has(slot.day)) joint.set(slot.day, simultaneous(unit,slot.day,r))
      estimate.short = joint.get(slot.day).some(c => c.keys.includes(slot.key))
    }
    const { count, short, alternatives } = estimate
    const booked = ids.includes(r.person)
    if (booked || short) result.push({ slot, booked, short, count, alternatives })
  }
  return result
}

// La stima del calendario e quella del modulo usano gli stessi criteri.
export function capacity(unit, slot, absent) {
  const ids = bookings(unit, slot).map(b => b.person)
  const task = unit.tasks.find(t => t.id === slot.task)
  const possible = []
  const available = []
  const adjacent = nearby(unit, slot)
  let count = 0
  let autonomous = 0
  let paired = false
  let trainees = 0
  for (const p of staff(unit)) {
    if (absent.has(p.id)) continue
    const state = suitability(unit, slot, p, adjacent)
    if (state.errors.length) continue
    available.push(p)
    if (state.autonomous) autonomous++
    if (state.trainee) {
      trainees++
      if (ids.includes(p.id)) paired = true
    }
    if (!state.trainee || task.countTrainees) count++
    if (!ids.includes(p.id)) possible.push({ person: p, state })
  }
  if (slot.rule.needs) {
    const { missing, gaps } = vacancies(slot.rule.needs, available)
    const assigned = available.filter(p => ids.includes(p.id))
    const open = vacancies(slot.rule.needs, assigned).gaps
    const alternatives = possible.filter(({person}) => rank(open, person) < 3)
      .sort((a,b) => rank(open, a.person) - rank(open, b.person))
    return { count, missing, gaps, short: missing > 0, alternatives, autonomous, need: 0 }
  }
  const need = Math.max(slot.rule.autonomy, paired ? 1 : 0)
  if (!autonomous && task.countTrainees) count -= trainees
  const missing = Math.max(0, slot.rule.min - count, need - autonomous)
  const alternatives = possible.filter(({ state }) => {
    if (autonomous < need) return state.autonomous
    return !state.trainee || (task.countTrainees && autonomous > 0)
  })
  return { count, missing, short: missing > 0, alternatives, autonomous, need }
}

function log(r, action, actor) {
  r.history.push({
    date: new Date().toISOString(), action, actor,
    status: r.status, granted: [...r.granted]
  })
}

function accept(r, days, actor) {
  ensure(days.length && days.every(day => r.days.includes(day)),
    'Scegli almeno un giorno da accogliere.')
  r.granted = r.days.filter(d => days.includes(d))
  r.status = official.includes(r.kind) ? 'agreed' : 'approved'
  log(r, 'Accoglimento', actor)
}

// Inversione esplicita della preferenza con un solo salvataggio.
// Se la nuova scelta è incompatibile, la richiesta precedente resta intatta.
export function changePreference(id, number, data) {
  return editUnit(id, unit => {
    const current = entries(unit).find(r => r.id === number)
    ensure(current?.status === 'pending' && preference(current.kind) &&
      preference(data.kind) && current.kind !== data.kind &&
      current.person === data.person && current.task === data.task &&
      staff(unit).some(p => p.mine && p.id === data.person) &&
      current.days.length === 1 && current.days[0] === data.start &&
      !current.from && !data.from, 'Preferenza non modificabile.')
    const other = entries(unit).filter(r => r !== current)
    const next = prepare({...unit, leave:other}, data)
    current.kind = next.kind
    current.level = next.level
    log(current, requestTypes(unit)[next.kind], 'Medico')
    return 'Preferenza aggiornata'
  })
}

export function submitRequest(id, data, personal = false) {
  return editUnit(id, unit => {
    const r = prepare(unit, data)
    if (personal) ensure(staff(unit).some(p => p.mine && p.id === r.person),
      'Profilo personale non collegato.')
    unit.leave ??= []
    r.id = unit.leave.length + 1
    log(r, 'Invio', personal ? 'Medico' : 'Reparto')
    if (policy(unit).auto.includes(r.kind) && !risks(unit, r).length) {
      accept(r, r.days, 'Automatico')
    }
    unit.leave.push(r)
    if (unit.phases) {
      for (const day of r.days) unit.phases[day.slice(0,7)] ||= 1
    }
    return outcome(r)
  })
}

export function decide(id, number, action, days, personal = false) {
  return editUnit(id, unit => {
    const r = entries(unit).find(x => x.id === number)
    ensure(r && live(r), 'Richiesta già chiusa.')
    if (personal) {
      ensure(staff(unit).some(p => p.mine && p.id === r.person)
        && action === 'withdrawn', 'Puoi ritirare solo le tue richieste in attesa.')
    }
    if (action === 'accept' && r.status === 'pending') {
      ensure(!preference(r.kind) || policy(unit).preferences,
        'Riattiva le preferenze prima di accoglierle.')
      accept(r, days ?? r.days, 'Reparto')
      return outcome(r)
    }
    const allowed = {
      pending: ['withdrawn', 'declined'],
      agreed: ['approved', 'revoked'], approved: ['revoked']
    }
    ensure(allowed[r.status].includes(action), 'Operazione non disponibile.')
    r.status = action
    log(r, outcome(r), personal ? 'Medico' : 'Reparto')
    return outcome(r)
  })
}

export function savePolicy(id, options) {
  return editUnit(id, unit => {
    ensure(['anonymous', 'private', 'shared'].includes(options.visibility),
      'Scegli la visibilità.')
    for (const cap of Object.values(options.limits)) {
      ensure(Number.isInteger(cap) && cap >= 0, 'Verifica i limiti.')
    }
    unit.leavePolicy = options
  })
}
