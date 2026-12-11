import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Recalculate a doctor rating when a patient updates feedback", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  await app.complete(ids)
  await app.success('feedback', 'patient', { ...ids, rating: 3, comment: 'First rating' })
  const first = await app.success('workspace', 'otherPatient')
  assert.equal(first.doctors.find(row => row.name === 'doctor').rating, '3.0')
  await app.success('feedback', 'patient', { ...ids, rating: 5, comment: 'Updated rating' })
  const revised = await app.success('workspace', 'otherPatient')
  assert.equal(revised.doctors.find(row => row.name === 'doctor').rating, '5.0')
  assert.equal(revised.doctors.find(row => row.name === 'otherDoctor').rating, null)
})
