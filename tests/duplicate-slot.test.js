import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Preserve the original slot when a doctor publishes the same time twice", async t => {
  const app = await portal(t)
  const id = await app.slot()
  const original = await app.success('workspace', 'doctor')
  const row = original.slots.find(slot => slot.id === id)
  const duplicate = await app.request('slots', 'doctor', { when: row.when })
  assert.equal(duplicate.status, 409)
  const refreshed = await app.success('workspace', 'doctor')
  assert.deepEqual(refreshed.slots, original.slots)
  const other = await app.success('slots', 'otherDoctor', { when: row.when })
  assert.equal(other.ok, true)
})
