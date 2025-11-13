import { db, type CacheStudent } from '@data/db'
import { enqueue, cache } from '@data/local'
import { v4 as uuid } from 'uuid'

export async function listStudents(classroomId: string): Promise<CacheStudent[]> {
  if (!db.cache_students) return []
  return db.cache_students.where('classroom_id').equals(classroomId).toArray()
}

export async function createStudent(classroomId: string, name: string) {
  const id = uuid()
  const s: CacheStudent = { id, name, classroom_id: classroomId }
  await enqueue('student', s)
  await cache.student(s)
}
