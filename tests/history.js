import assert from 'node:assert/strict'
import { sample } from '../database/trial.js'
import { seedHistory, trackHistory } from '../database/timeline.js'

const state = sample(30)
const u = state.units[0]
seedHistory(state)
for (const [month, phase] of Object.entries(u.phases)) {
  assert.equal(u.timeline[month].length, phase)
}
const jan = u.timeline['2027-01']
assert.ok(jan[0].rows.some(r => r.alert))
assert.ok(!jan[1].rows.some(r => r.alert))
assert.ok(jan[2].rows.some(r => r.alert))
assert.ok(!jan[3].rows.some(r => r.alert))
const original = JSON.stringify(jan)
u.bookings['2027-01-08/1/1'].pop()
trackHistory(state)
assert.equal(jan.length, 7)
assert.equal(JSON.stringify(jan.slice(0,6)), original)
trackHistory(state)
assert.equal(jan.length, 7)
u.phases['2027-03'] = 3
trackHistory(state)
assert.equal(u.timeline['2027-03'].at(-1).stage, 3)
console.log('Storico e variazioni OK')
u.phases['2027-04'] = 5
trackHistory(state)
assert.deepEqual(u.timeline['2027-04'].map(v => v.stage), [1,2,3,4,5])
