import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Verify that closed slots remain visible to their owning doctor", async t => {
  const app = await portal(t)
  const id = await app.slot()
  await app.success('availability', 'doctor', { slot: id, open: false })
  const owner = await app.success('workspace', 'doctor')
  assert.equal(owner.slots.find(row => row.id === id).open, false)
  for (const role of ['patient', 'otherDoctor', 'admin']) {
    const workspace = await app.success('workspace', role)
    assert.ok(!workspace.slots.some(row => row.id === id))
  }
  await app.success('availability', 'doctor', { slot: id, open: true })
  const reopened = await app.success('workspace', 'patient')
  assert.ok(reopened.slots.some(row => row.id === id && row.open))
})
