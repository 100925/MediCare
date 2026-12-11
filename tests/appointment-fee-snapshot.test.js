import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Preserve the booked fee after a directory price change", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  const doctor = await app.store.get('user:doctor@example.test')
  doctor.fee = 800
  await app.store.replace(doctor)
  const workspace = await app.success('workspace', 'patient')
  const profile = workspace.doctors.find(row => row.id === doctor._id)
  assert.equal(profile.fee, 800)
  assert.equal(workspace.visits.find(row => row.id === ids.visit).fee, 650)
})
