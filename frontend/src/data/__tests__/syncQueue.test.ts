import { beforeEach, expect, test } from 'vitest'
import { db } from '@data/db'
import { buildBatch, enqueueOp, markApplied } from '@data/syncQueue'

beforeEach(async () => {
  await db.outbox.clear()
})

test('buildBatch arma lote con ops', async () => {
  await enqueueOp({ opId: '1', entity: 'Classroom', opType: 'UPSERT', payload: { id: 'c1', name: '5A' } })
  const batch = await buildBatch()
  expect(batch.ops.length).toBe(1)
  await markApplied([String(batch.ops[0].opId)])
  const batch2 = await buildBatch()
  expect(batch2.ops.length).toBe(0)
})
