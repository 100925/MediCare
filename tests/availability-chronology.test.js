import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Verify chronological ordering for slots published out of order", async t => {
  const app = await portal(t)
  const later = await app.slot('doctor', 7)
  const sooner = await app.slot('otherDoctor', 1)
  const middle = await app.slot('doctor', 3)
  const workspace = await app.success('workspace', 'patient')
  assert.deepEqual(workspace.slots.map(row => row.id), [sooner, middle, later])
})
