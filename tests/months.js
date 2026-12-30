import { review } from '../database/review.js'
import assert from 'node:assert/strict'
import { sample } from '../database/trial.js'
import { dayNumber, dayString, slots, bookings } from '../database/agenda.js'
import { coverage } from '../database/coverage.js'

assert.equal(sample().units[0].staff.length, 20)
const u = sample(30).units[0]
assert.equal(u.staff.length, 30)
assert.equal(new Set(u.staff.map(p => p.code)).size, 30)
assert.equal(u.periods.length, 2)
for (const month of ['2026-11', '2026-12', '2027-01']) {
  const people = new Set()
  for (let n = dayNumber(month + '-01'); dayString(n).startsWith(month); n++) {
    const list = slots(u, dayString(n))
    assert.ok(list.length)
    for (const slot of list) {
      const result = coverage(u, slot)
      assert.equal(result.missing, 0)
      assert.deepEqual(result.issues, [])
      for (const b of bookings(u, slot)) people.add(b.person)
    }
  }
  assert.equal(people.size, 30)
  assert.equal(u.phases[month], 6)
}
for (const m of ['02', '03', '04']) {
  assert.ok(u.leave.some(r => r.days[0].startsWith('2027-' + m)))
}
console.log('Tre mesi completi, 30 medici e richieste future OK')
assert.ok(review(u, '2027-02-08').conflicts.some(c => c.assigned.length))
assert.ok(review(u, '2027-03-08').conflicts.some(c => c.missing > 0))
