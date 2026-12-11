import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Verify that a registered email can sign in with different casing", async t => {
  const app = await portal(t)
  const form = {
    email: '  NewPatient@Example.test  ', name: '  New Patient  ',
    password: 'synthetic-test-password',
  }
  await app.success('register', null, form)
  const login = await app.success('login', null, {
    email: 'NEWPATIENT@example.test', password: form.password,
  })
  assert.equal(login.user.name, 'New Patient')
  assert.equal(login.user.role, 'patient')
  assert.ok(login.token)
  const duplicate = await app.request('register', null, { ...form, email: 'newpatient@example.test' })
  assert.equal(duplicate.status, 409)
})
