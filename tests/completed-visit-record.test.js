import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Keep completed notes and invoice stable on a repeated completion", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  await app.complete(ids)
  const first = await app.success('workspace', 'patient')
  const receipt = first.visits[0].invoice
  assert.equal(receipt.paid, false)
  assert.ok(receipt.number.startsWith('MC-'))
  const retry = await app.request('complete', 'doctor', {
    ...ids, notes: 'Revised record', prescription: 'Revised instructions',
  })
  assert.equal(retry.status, 409)
  const current = await app.success('workspace', 'patient')
  assert.deepEqual(current.visits[0], first.visits[0])
})
