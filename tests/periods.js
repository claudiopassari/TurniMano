// Controlli ripetibili senza dipendere dalla data della macchina.
import assert from 'node:assert/strict'
import { hoursAt, siteAt, statusAt, validatePerson } from '../database/people.js'

const task = { id: 1, defaults: { 1: 'Autonomo' } }
const unit = {
  profiles: [{ id: 1, active: true }],
  hours: [{ start: '2025-01-01', hours: '38' }],
  tasks: [task]
}
const period = { start: '2026-03-01', end: '2026-03-31' }
const person = {
  first: 'Ada', last: 'Prova', code: 'AP', profile: 1,
  terms: [{ ...period, hours: '30', sites: { 3: 'Esclusa' } }],
  rules: [{
    ...period, type: 'Attività', task: 1, value: 'Non abilitato', name: ''
  }]
}
validatePerson(unit, person, [])
for (const day of ['2026-02-28', '2026-04-01']) {
  assert.equal(hoursAt(unit, person, day), '38')
  assert.equal(siteAt(person, 3, day), 'Consentita')
  assert.equal(statusAt(unit, person, task, day), 'Autonomo')
}
for (const day of [period.start, period.end]) {
  assert.equal(hoursAt(unit, person, day), '30')
  assert.equal(siteAt(person, 3, day), 'Esclusa')
  assert.equal(statusAt(unit, person, task, day), 'Non abilitato')
}
person.rules.push({
  ...person.rules[0], start: period.end, end: '2026-04-02'
})
assert.throws(() => validatePerson(unit, person, []), /sovrapposti/)
person.rules[1].start = '2026-04-01'
validatePerson(unit, person, [])
console.log('Periodi OK')
