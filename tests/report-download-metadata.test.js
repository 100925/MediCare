import test from 'node:test'
import assert from 'node:assert/strict'
import { portal } from './support/portal.js'

test("Verify PDF attachment headers and exact downloaded content", async t => {
  const app = await portal(t)
  const ids = await app.booking()
  const bytes = Buffer.from('%PDF-1.4 Example document')
  await app.success('reports', 'patient', {
    ...ids, name: 'visit.pdf', content: bytes.toString('base64'),
  })
  const workspace = await app.success('workspace', 'patient')
  const report = workspace.visits[0].reports[0]
  const response = await app.request('download', 'patient', { ...ids, report: report.id })
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-disposition'), /^attachment/)
  assert.match(response.headers.get('content-type'), /application\/pdf/)
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), bytes)
})
