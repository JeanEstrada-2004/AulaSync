import { db, type CacheAssessment } from '@data/db'
import { enqueue, cache } from '@data/local'
import { v4 as uuid } from 'uuid'

export async function listAssessments(classroomId?: string): Promise<CacheAssessment[]> {
  if (!db.cache_assessments) return []
  return classroomId
    ? db.cache_assessments.where('classroom_id').equals(classroomId).toArray()
    : db.cache_assessments.toArray()
}

export async function createAssessment(classroomId: string, title: string, dateISO: string, subjectId?: string) {
  const id = uuid()
  const a: CacheAssessment = { id, classroom_id: classroomId, title, date: dateISO } as any
  if (subjectId) (a as any).subject_id = subjectId
  await enqueue('assessment', a)
  await cache.assessment(a)
  return id
}
