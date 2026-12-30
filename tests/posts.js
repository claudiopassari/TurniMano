import assert from 'node:assert/strict'
import { sample } from '../database/trial.js'
import { slots } from '../database/agenda.js'
import { coverage, suitability } from '../database/coverage.js'
import { capacity } from '../database/requests.js'
import { review } from '../database/review.js'

const u = sample(30).units[0]
const day = '2027-03-08'
const list = slots(u, day)
assert.equal(list.length, 8)
assert.equal(list.filter(s => s.sites.length === 2).length, 1)
assert.equal(list.filter(s => s.site === 3 && s.from === '08:00' &&
  u.tasks.find(t => t.id === s.task).name.startsWith('Sala')).length, 2)
const amb = list.find(s => s.task === 2)
const team = (...ids) => coverage(u, amb, ids.map(person => ({person})))
assert.equal(team(26,27,28).missing, 1)
assert.equal(team(4,26,27).missing, 0)
assert.equal(team(4,5,6).missing, 0)
assert.equal(team(4,4,26).missing, 1)
const guard = list.find(s => s.task === 3)
assert.ok(suitability(u, guard, u.staff[25]).errors.length)
assert.equal(capacity(u, amb, new Set([1,2,3])).short, false)
assert.ok(review(u, day).conflicts.length)
console.log('Postazioni, dirigenti e specializzandi OK')
const small = sample(30).units[0]
small.tasks = small.tasks.slice(0,2)
small.staff = small.staff.slice(0,4)
small.leave = [{ person: 1, days: [day], kind: 'holiday', status: 'pending' }]
assert.ok(review(small, day).conflicts.some(c => c.joint?.missing === 1))
small.compatible = { '1-4': true }
assert.equal(review(small, day).conflicts.length, 0)

const { upgradePosts, newSeries } = await import('../database/posts.js')
const { protectedDate } = await import('../database/agenda.js')
const legacy = sample().units[0]
legacy.phases = { '2027-01': 7 }
upgradePosts(legacy)
assert.equal(legacy.tasks.length, 8)
assert.equal(protectedDate(legacy), undefined)
const old = legacy.tasks[0]
legacy.tasks[0] = newSeries(old, { sites: [3], needs: {1:2,2:2},
  shifts: [{ id:2, from:'08:00', to:'12:00', days:[5,6] }]
}, '2027-03-01')
assert.equal(protectedDate(legacy), undefined)
assert.equal(slots(legacy,'2027-03-08').some(s => s.task === 1), false)
assert.equal(slots(legacy,'2027-03-07').find(s => s.task === 1).rule.min,4)
console.log('Turni simultanei e migrazione senza perdita di assegnazioni OK')
