import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Check the five-report limit without dropping existing attachments", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  const content = Buffer.from('%PDF-1.4 Example').toString('base64')
  const names = []
  for (let index = 1; index <= 5; index++) {
    const name = 'example-' + index + '.pdf'
    names.push(name)
    await app.success('reports', 'patient', { ...ids, name, content })
  }
  const overflow = await app.request('reports', 'patient', { ...ids, name: 'extra.pdf', content })
  assert.equal(overflow.status, 400)
  const workspace = await app.success('workspace', 'doctor')
  const reports = workspace.visits[0].reports
  assert.deepEqual(reports.map(row => row.name), names)
  assert.equal(new Set(reports.map(row => row.id)).size, 5)
})
