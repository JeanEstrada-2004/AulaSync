import { db, CacheStudent, CacheAssessment, CacheGrade, CacheAttendance, CacheTask, CacheSubmission, CacheNote, CacheSubject } from '@data/db'
import { getJSON } from '@services/api'

export async function refreshClassroomFromAPI(classroomId: string): Promise<{
  students: number; subjects: number; assessments: number; grades: number; attendance: number; tasks: number; submissions: number; notes: number;
}> {
  let students = 0, subjects = 0, assessments = 0, grades = 0, attendance = 0, tasks = 0, submissions = 0, notes = 0

  // Students
  try {
    const s = await getJSON<CacheStudent[]>(`/classrooms/${classroomId}/students`)
    await db.cache_students.bulkPut(s)
    students = s.length
  } catch {}

  // Assessments + grades
  let as: CacheAssessment[] = []
  try {
    as = await getJSON<CacheAssessment[]>(`/classrooms/${classroomId}/assessments`)
    await db.cache_assessments.bulkPut(as); assessments = as.length
  } catch {}
  for (const a of as) {
    try {
      const gs = await getJSON<Array<{ student_id: string; score: number; updated_at: string; updated_by_role?: string }>>(`/assessments/${a.id}/grades`)
      const mapped: CacheGrade[] = gs.map(g => ({ id: `${a.id}:${g.student_id}`, assessment_id: a.id, student_id: g.student_id, score: g.score, updated_at: g.updated_at, updated_by_role: g.updated_by_role }))
      await db.cache_grades.bulkPut(mapped); grades += mapped.length
    } catch {}
  }

  // Attendance
  try {
    const at = await getJSON<CacheAttendance[]>(`/classrooms/${classroomId}/attendance`)
    await db.cache_attendance.bulkPut(at); attendance = at.length
  } catch {}

  // Tasks + submissions
  let ts: CacheTask[] = []
  try {
    ts = await getJSON<CacheTask[]>(`/classrooms/${classroomId}/tasks`)
    await db.cache_tasks.bulkPut(ts); tasks = ts.length
  } catch {}
  for (const t of ts) {
    try {
      const subs = await getJSON<CacheSubmission[]>(`/tasks/${t.id}/submissions`)
      await db.cache_submissions.bulkPut(subs); submissions += subs.length
    } catch {}
  }

  // Notes (no endpoint por aula → por cada estudiante)
  let ss: CacheStudent[] = []
  try { ss = await db.cache_students.where('classroom_id').equals(classroomId).toArray() } catch {}
  for (const s of ss) {
    try {
      const ns = await getJSON<CacheNote[]>(`/students/${s.id}/notes`)
      await db.cache_notes.bulkPut(ns); notes += ns.length
    } catch {}
  }

  return { students, subjects, assessments, grades, attendance, tasks, submissions, notes }
}
  // Subjects
  try {
    const subs = await getJSON<CacheSubject[]>(`/classrooms/${classroomId}/subjects`)
    await db.cache_subjects.bulkPut(subs); subjects = subs.length
  } catch {}
