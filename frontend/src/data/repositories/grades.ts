import { db, type CacheGrade } from '@data/db'
import { enqueue, cache } from '@data/local'
import { v4 as uuid } from 'uuid'

export async function listGrades(assessmentId: string): Promise<CacheGrade[]> {
  if (!db.cache_grades) return []
  return db.cache_grades.where('assessment_id').equals(assessmentId).toArray()
}

export async function upsertGrade(assessmentId: string, studentId: string, score: number) {
  // naive create (UI ya decide si es update con id)
  const id = uuid()
  const updated_at = new Date().toISOString()
  const item: CacheGrade = { id, assessment_id: assessmentId, student_id: studentId, score, updated_at, updated_by_role: 'TEACHER' }
  await enqueue('grade', item)
  await cache.grade(item)
}
