import assert from 'node:assert/strict'
import { dates, touches, unavailable, wishes, colleagues } from '../database/availability.js'
import { prepare, risks } from '../database/requests.js'
import { history, balance } from '../database/balances.js'
import { coverage, suitability } from '../database/coverage.js'
import { slots } from '../database/agenda.js'

const day = '2027-01-31'
const next = '2027-02-01'
const staff = [1, 2, 3].map(id => ({
  id, code: 'A' + id, profile: 1, terms: [], rules: []
}))
const rule = {
  site: 3, start: day, repeat: 'once', from: '22:00', to: '06:00',
  id: 1, pauses: [], min: 2, autonomy: 1
}
const task = {
  id: 1, sites: [3], rules: [rule], defaults: { 1: 'Autonomo' }
}
const unit = { staff, periods: [{ site: 3 }], tasks: [task], leave: [] }
const slot = slots(unit, day)[0]
const data = { person: 1, kind: 'unavailable', level: 'Importante',
  start: next, from: '05:30', to: '07:30' }
const r = prepare(unit, data)
r.created = day
unit.leave.push(r)
assert.equal(unavailable(unit, slot, 1), false)
assert.throws(() => prepare(unit, data), /sovrapposta/)
assert.equal(touches({ ...r, from: '06:00' }, [next], slot), false)
assert.equal(touches(r, [next], slot), true)
assert.deepEqual(dates(next, '2027-02-21', [0]), [next, '2027-02-08', '2027-02-15'])
assert.throws(() => dates(next, day))
assert.throws(() => dates(day, day, [0]))
assert.throws(() => prepare(unit, { ...data, to: '05:30' }))
unit.bookings = { [slot.key]: [{ person: 1, source: 'direzione' }] }
assert.equal(risks(unit, r)[0].booked, true)
assert.equal(coverage(unit, slot).count, 1)
r.status = 'approved'
r.granted = [...r.days]
assert.equal(unavailable(unit, slot, 1), true)
assert.ok(suitability(unit, slot, staff[0]).errors.includes('Indisponibilità confermata'))
assert.equal(coverage(unit, slot).count, 0)
assert.equal(unit.bookings[slot.key].length, 1)
unit.leave.push({ ...r, from: '09:00', to: '11:00' })
assert.equal(colleagues(unit, 2, next), 1)
assert.equal(colleagues(unit, 1, next), 0)
unit.leavePolicy = { visibility: 'private', limits: { Importante: 2 } }
assert.equal(colleagues(unit, 2, next), null)
assert.throws(() => prepare(unit, { ...data, start: '2027-02-10' }), /Limite/)
unit.leavePolicy.visibility = 'shared'
assert.deepEqual(colleagues(unit, 2, next), [1])
const like = { ...data, person: 2, kind: 'prefer', task: 1 }
assert.throws(() => prepare(unit, like), /disattivate/)
unit.leavePolicy.preferences = true
unit.leave.push({ ...prepare(unit, like), granted: [next], status: 'approved' })
assert.equal(wishes(unit, slot, 2), 'Turno desiderato')
assert.equal(unavailable(unit, slot, 2), false)
unit.leavePolicy.preferences = false
assert.equal(wishes(unit, slot, 2), '')

const days = [day, next, '2027-02-02']
unit.leave = [
  { ...r, kind: 'holiday', days, granted: [day, next], from: '', to: '' },
  { ...r, kind: 'permit', status: 'declined', granted: [] },
  { ...r, kind: 'permit', status: 'withdrawn', granted: [] },
  { ...r, kind: 'recovery', status: 'pending', granted: [] }
]
const stats = history(unit, 1, 3, next)
assert.equal(stats.requests, 3)
assert.equal(stats.declined, 1)
assert.equal(stats.partial, 1)
assert.equal(stats.granted, 2)
unit.balances = { 1: { holiday: { value: 10, date: day } } }
assert.equal(balance(unit, 1, 'holiday', day).future, 1)
assert.equal(balance(unit, 1, 'holiday', next).remaining, 9)
unit.balances[1].holiday = { value: 9, date: next }
assert.equal(balance(unit, 1, 'holiday', next).remaining, 9)
assert.equal(balance(unit, 1, 'recovery', next).pending, 2)
assert.equal(balance(unit, 1, 'permit', next).pending, 0)
console.log('Disponibilità, privacy, priorità e saldi OK')
