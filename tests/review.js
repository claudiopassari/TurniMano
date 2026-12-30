import assert from 'node:assert/strict'
import { review, alternativeDay } from '../database/review.js'
import { prepare } from '../database/requests.js'
import { today } from '../database/registry.js'
import { dayNumber, dayString } from '../database/agenda.js'

const day = today()
const next = dayString(dayNumber(day) + 1)
const staff = [1, 2, 3].map(id => ({ id, profile: 1 }))
const rule = {
  site: 1, start: day, repeat: 'week', days: [0, 1, 2, 3, 4, 5, 6],
  from: '08:00', to: '16:00', id: 1, pauses: [], min: 2, autonomy: 0
}
const task = {
  id: 1, sites: [1], rules: [rule], defaults: { 1: 'Autonomo' }
}
const u = { staff, periods: [{ site: 1 }], tasks: [task], leave: [] }
function request(person, start = day) {
  const r = prepare(u, { person, start, kind: 'off', level: 'Ordinaria' })
  u.leave.push(r)
  return r
}

const a = request(1)
assert.equal(review(u, day).conflicts.length, 0)
const b = request(2)
const result = () => review(u, day, true)
assert.equal(result().conflicts[0].missing, 1)
assert.equal(result().options.length, 2)
assert.equal(alternativeDay(u, a), next)
rule.min = 1
assert.equal(result().conflicts.length, 0)
rule.min = 2
b.level = 'Importante'
assert.equal(result().options.length, 2)
b.level = 'Ordinaria'
const past = request(1, next)
past.status = 'declined'
assert.equal(result().options[0].r, b)
u.leave.reverse()
assert.equal(result().options[0].r, b)
b.status = 'agreed'
b.granted = b.days
assert.equal(result().options[0].r, a)
assert.equal(a.status, 'pending')
a.status = 'approved'
a.granted = a.days
assert.equal(result().options.length, 0)
rule.from = '22:00'
rule.to = '06:00'
u.leave = [a]
const night = request(2, next)
assert.equal(review(u, next).conflicts[0].slot.day, day)
night.from = '06:00'
night.to = '07:00'
assert.equal(review(u, next).conflicts.length, 0)
assert.equal(review(u, next).missingData, true)
u.tasks = []
assert.equal(result().missingData, true)
assert.equal(result().conflicts.length, 0)
assert.equal(alternativeDay(u, a), '')
console.log('Copertura, priorità, storico, alternative e notte OK')
