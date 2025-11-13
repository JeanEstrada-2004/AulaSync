import { db } from "@data/db";
import { postJSON } from "@services/api";

export type SyncState = "idle" | "syncing" | "error" | "done";

export async function buildBatch() {
  const ops = await db.outbox.orderBy('ts').toArray()
  return { ops: ops.map(o => ({ entity: o.entity, payload: o.payload })) }
}

export async function syncNow(): Promise<{ processed: number; inserted: number; updated: number; errors: any[] }> {
  const batch = await buildBatch()
  if (batch.ops.length === 0) return { processed: 0, inserted: 0, updated: 0, errors: [] }
  const data = await postJSON('/sync/batch', batch, true)
  if (!data.errors || data.errors.length === 0) {
    await db.outbox.clear()
  }
  return { processed: data.processed ?? 0, inserted: data.inserted ?? 0, updated: data.updated ?? 0, errors: data.errors ?? [] }
}
