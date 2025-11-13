import { db } from '@data/db'
import type { CacheClassroom } from '@data/db'
import { enqueue, cache } from '@data/local'
import { v4 as uuid } from 'uuid'

export async function listClassrooms(): Promise<CacheClassroom[]> {
  try {
    if (!db.cache_classrooms) return []
    return await db.cache_classrooms.toArray()
  } catch {
    return []
  }
}

export async function upsertClassrooms(rows: CacheClassroom[]) {
  if (!rows?.length) return
  await db.cache_classrooms.bulkPut(rows)
}

// Compat: algunos componentes usan createClassroom() del repositorio
export async function createClassroom(name: string, teacherId?: string) {
  const s = await db.settings.get('singleton')
  const id = uuid()
  const payload: CacheClassroom = { id, name, teacher_id: teacherId || s?.teacherId || '' }
  await enqueue('classroom', payload)
  await cache.classroom(payload)
  return id
}
