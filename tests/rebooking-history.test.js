import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Retain the original patient history when another patient rebooks", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  await app.success('cancel', 'patient', ids)
  await app.success('book', 'otherPatient', { slot: ids.slot })
  const former = await app.success('workspace', 'patient')
  const current = await app.success('workspace', 'otherPatient')
  assert.deepEqual(former.visits.map(row => row.status), ['Cancelled'])
  assert.deepEqual(current.visits.map(row => row.status), ['Booked'])
  assert.notEqual(former.visits[0].id, current.visits[0].id)
  const doctor = await app.success('workspace', 'doctor')
  assert.equal(doctor.visits.filter(row => row.slot === ids.slot).length, 2)
})
