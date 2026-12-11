import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Check appointment start times at the half-hour boundary", async t => {
  const app = await portal(t)
  const when = new Date()
  when.setUTCDate(when.getUTCDate() + 2)
  when.setUTCHours(9, 15, 0, 0)
  const quarter = await app.request('slots', 'doctor', { when })
  assert.equal(quarter.status, 400)
  when.setUTCMinutes(30)
  await app.success('slots', 'doctor', { when })
  when.setUTCSeconds(1)
  const offBySecond = await app.request('slots', 'doctor', { when })
  assert.equal(offBySecond.status, 400)
  const workspace = await app.success('workspace', 'doctor')
  assert.equal(workspace.slots.length, 1)
})
