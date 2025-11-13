import Dexie, { Table } from "dexie";

/** Settings singleton */
export interface Settings {
  id: 'singleton';
  apiUrl: string;
  syncToken?: string;
  teacherId?: string;
  role?: 'STUDENT'|'TEACHER'|'ADMIN'|'TECH';
}

/** Cache entities (snake_case) */
export interface CacheClassroom { id: string; name: string; teacher_id: string; created_at?: string; updated_at?: string }
export interface CacheStudent   { id: string; name: string; classroom_id: string; created_at?: string; updated_at?: string }
export interface CacheAssessment{ id: string; classroom_id: string; title: string; date: string; created_at?: string; updated_at?: string }
export interface CacheSubject  { id: string; classroom_id: string; name: string; created_at?: string; updated_at?: string }
export interface CacheGrade     { id: string; assessment_id: string; student_id: string; score: number; updated_at: string; updated_by_role?: string }
export interface CacheAttendance{ id: string; classroom_id: string; student_id: string; date: string; status: 'present'|'absent'|'late'|'justified'; updated_at?: string; updated_by_role?: string }
export interface CacheTask      { id: string; classroom_id: string; title: string; due_date?: string; created_at?: string; updated_at?: string }
export interface CacheSubmission{ id: string; task_id: string; student_id: string; grade?: number; updated_at?: string; updated_by_role?: string }
export interface CacheNote      { id: string; classroom_id: string; student_id?: string; text: string; created_by_role: string; created_at?: string; updated_at?: string }

/** Outbox operation (PK autoincremental) */
export interface OutboxOp { id?: number; entity: string; payload: any; ts: string }

export class AulaSyncDB extends Dexie {
  settings!: Table<Settings, string>;
  cache_classrooms!: Table<CacheClassroom, string>;
  cache_students!: Table<CacheStudent, string>;
  cache_assessments!: Table<CacheAssessment, string>;
  cache_subjects!: Table<CacheSubject, string>;
  cache_grades!: Table<CacheGrade, string>;
  cache_attendance!: Table<CacheAttendance, string>;
  cache_tasks!: Table<CacheTask, string>;
  cache_submissions!: Table<CacheSubmission, string>;
  cache_notes!: Table<CacheNote, string>;
  outbox!: Table<OutboxOp, number>;

  constructor() {
    // ⚠️ Renombrada la BD para evitar migrar PKs previas
    super('AulaSyncDB_v2');

    // Versión inicial con esquema estable (no cambiar PKs en futuras versiones)
    this.version(1).stores({
      settings: 'id',                                        // pk fija 'singleton'
      cache_classrooms: 'id, teacher_id, updated_at',
      cache_students: 'id, classroom_id, updated_at',
      cache_assessments: 'id, classroom_id, date, updated_at',
      cache_grades: 'id, assessment_id, student_id, updated_at',
      cache_attendance: 'id, classroom_id, student_id, date, updated_at',
      cache_tasks: 'id, classroom_id, due_date, updated_at',
      cache_submissions: 'id, task_id, student_id, updated_at',
      cache_notes: 'id, classroom_id, student_id, updated_at',
      outbox: '++id, ts, entity'                             // pk autoincremental estable
    });
    // v2: añade subjects sin tocar PKs existentes
    this.version(2).stores({
      cache_subjects: 'id, classroom_id, updated_at'
    });
  }
}

export const db = new AulaSyncDB();
