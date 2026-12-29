// Date fisse vicine al cambio di mese, senza dipendenze dal browser.
import assert from 'node:assert/strict'
import { repeats, slots, protectedDate } from '../database/agenda.js'
import { coverage, suitability } from '../database/coverage.js'
import { checkClock } from '../database/activities.js'

const friday = '2027-01-29'
const night = {
  id: 1, site: 3, start: friday, end: '', repeat: 'week',
  days: [4, 6], from: '20:00', to: '08:00', min: 2, max: 3,
  autonomy: 1, pauses: [], changes: {}, festival: 'normal'
}
const task = {
  id: 1, sites: [3], rules: [night], countTrainees: false,
  defaults: { 1: 'Autonomo', 2: 'Solo in affiancamento' }
}
const doctor = id => ({
  id, profile: id, code: 'P' + id, terms: [], rules: []
})
const unit = {
  periods: [{ site: 3 }, { site: 4 }], tasks: [task],
  staff: [doctor(1), doctor(2)], bookings: {}, travel: { '3-4': 30 }
}
const sunday = '2027-01-31'
const monday = '2027-02-01'
assert.equal(slots(unit, sunday)[0].last, monday)
assert.throws(() => checkClock('10:00', '10:00'))
assert.equal(slots(unit, monday).length, 0)
assert.equal(repeats({ ...night, repeat: 'two' }, '2027-02-05'), false)
assert.equal(repeats({ ...night, repeat: 'two' }, '2027-02-12'), true)
assert.equal(repeats({ ...night, repeat: 'month' }, '2027-03-29'), true)
assert.equal(repeats({ ...night, repeat: 'month' }, '2027-02-28'), false)
night.pauses = [{ start: friday, end: friday }]
assert.equal(slots(unit, friday).length, 0)
unit.holidays = [sunday]
night.festival = 'skip'
assert.equal(slots(unit, sunday).length, 0)
night.festival = 'only'
assert.equal(slots(unit, sunday).length, 1)
night.festival = 'normal'
night.changes[sunday] = { from: '21:00', to: '08:00' }
assert.equal(slots(unit, sunday)[0].from, '21:00')
assert.equal(slots(unit, '2027-02-07')[0].from, '20:00')

const a = slots(unit, sunday)[0]
const one = { person: 1, source: 'direzione', site: 3, from: '21:00', to: '08:00' }
const two = { ...one, person: 2, source: 'reparto' }
unit.bookings[a.key] = [one, two]
assert.equal(coverage(unit, a).missing, 1)
task.countTrainees = true
assert.equal(coverage(unit, a, [one, one]).count, 1)
assert.equal(coverage(unit, a).missing, 0)
assert.match(coverage(unit, a, [two]).issues.join(), /Affiancamento/)
unit.staff[0].rules.push({
  type: 'Attività', task: 1, start: monday, value: 'Non abilitato'
})
assert.match(coverage(unit, a).issues.join(), /Affiancamento/)
unit.staff[0].rules = []
assert.equal(protectedDate(unit), undefined)
night.changes[sunday].to = '07:00'
assert.equal(protectedDate(unit), sunday)
night.changes[sunday].to = '08:00'

const day = { ...night, site: 4, start: monday, repeat: 'once',
  changes: {}, from: '07:45', to: '12:00' }
unit.tasks.push({ ...task, id: 2, rules: [day], sites: [3, 4] })
unit.compatible = { '1-2': true }
const errors = () => suitability(unit, slots(unit, monday)[0], unit.staff[0]).errors
assert.match(errors().join(), /sedi diverse/)
day.site = 3
assert.deepEqual(errors(), [])
unit.compatible = {}
assert.match(errors().join(), /Sovrapposizione/)
day.site = 4
day.from = '08:29'
assert.match(errors().join(), /Trasferimento/)
day.from = '08:30'
assert.deepEqual(errors(), [])
console.log('Serie, eccezioni, coperture e trasferimenti OK')
