import { db, OutboxOp, CacheClassroom, CacheStudent, CacheAssessment, CacheTask, CacheNote, CacheSubmission, CacheAttendance, CacheGrade, CacheSubject } from '@data/db'
import { v4 as uuid } from 'uuid'

export async function enqueue(entity: string, payload: any) {
  const op: OutboxOp = { entity, payload, ts: new Date().toISOString() }
  await db.outbox.add(op)
}

// Cache writers (best-effort for UX)
export const cache = {
  classroom: async (c: CacheClassroom) => db.cache_classrooms.put(c),
  student: async (s: CacheStudent) => db.cache_students.put(s),
  assessment: async (a: CacheAssessment) => db.cache_assessments.put(a),
  subject: async (s: CacheSubject) => db.cache_subjects.put(s),
  grade: async (g: CacheGrade) => db.cache_grades.put(g),
  attendance: async (a: CacheAttendance) => db.cache_attendance.put(a),
  task: async (t: CacheTask) => db.cache_tasks.put(t),
  submission: async (s: CacheSubmission) => db.cache_submissions.put(s),
  note: async (n: CacheNote) => db.cache_notes.put(n),
}
