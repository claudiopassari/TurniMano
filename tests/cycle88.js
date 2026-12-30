import assert from 'node:assert/strict'
import { sample } from '../database/trial.js'
import { seedHistory, labels } from '../database/timeline.js'
import { prepare } from '../database/requests.js'

const u = sample(30).units[0]
assert.equal(labels.length,7)
assert.equal(u.phases['2027-01'],6)
assert.equal(u.phases['2027-03'],1)
const request = {person:2, level:'Importante', start:'2027-05-04'}
for (const level of ['Ordinaria','Importante','Indispensabile']) {
  assert.equal(prepare(u,{...request,kind:'holiday',level}).level,level)
}
for (const kind of ['off','permit','recovery']) {
  assert.throws(() => prepare(u,{...request,kind}),/Tipo/)
}
assert.throws(() => prepare(u,{...request,kind:'prefer',task:0}), /attività/)
assert.equal(prepare(u,{...request,kind:'avoid',task:7}).task,7)
const versions = Array.from({length:7},(_,i) => ({stage:i+1,rows:[{text:'rev'+i}]}))
const legacy = {phases:{ jan:7, feb:5, mar:2, apr:1, may:0 }, timeline:{jan:versions}}
const state = {units:[legacy]}
seedHistory(state)
seedHistory(state)
assert.deepEqual(legacy.phases,{jan:6,feb:4,mar:1,apr:1,may:0})
assert.deepEqual(versions.map(v=>v.stage),[1,1,2,3,4,5,6])
assert.equal(legacy.timeline.jan[1].rows[0].text,'rev1')
console.log('Sei fasi, migrazione ripetibile, storico e tipi ammessi OK')
