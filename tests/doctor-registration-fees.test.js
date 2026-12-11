import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Cover free consultations and the maximum consultation fee", async t => {
  const app = await portal(t)
  for (const fee of [0, 100000]) {
    const profile = await app.success('doctors', 'admin', {
      email: 'fee' + fee + '@example.test', password: 'synthetic-test-password',
      name: 'Example doctor ' + fee, specialty: 'Dermatology', fee,
    })
    assert.equal(profile.fee, fee)
    assert.equal(profile.specialty, 'Dermatology')
  }
  const workspace = await app.success('workspace', 'patient')
  const fees = workspace.doctors.filter(row => row.specialty === 'Dermatology').map(row => row.fee)
  assert.deepEqual(fees.sort((a, b) => a - b), [0, 100000])
})
