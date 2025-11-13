import { db, OutboxOp } from '@data/db'
export async function enqueueOp(op: OutboxOp) {
  const enriched = { ...op, ts: op.ts || new Date().toISOString() }
  await db.outbox.put(enriched)
}

export async function buildBatch() {
  const ops = await db.outbox.toArray()
  return {
    deviceId: 'pwa-123',
    deviceTs: new Date().toISOString(),
    ops: ops.map(o => ({ opId: o.opId, entity: o.entity, opType: o.opType, payload: o.payload, ts: o.ts }))
  }
}

export async function markApplied(opIds: string[]) {
  await db.outbox.where('opId').anyOf(opIds).delete()
}

export async function backoff(ms = 1000) { return new Promise(res => setTimeout(res, ms)) }
