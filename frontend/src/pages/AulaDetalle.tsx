import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { db, CacheStudent, CacheAssessment, CacheTask, CacheSubmission, CacheNote, CacheAttendance, CacheGrade, CacheSubject } from '@data/db'
import { enqueue, cache } from '@data/local'
import { getJSON, download } from '@services/api'
import { refreshClassroomFromAPI } from '@services/refresh'
import { v4 as uuid } from 'uuid'
import '@/styles/pages/aula-detalle.css'
import Icon from '@/components/Icon'

type Tab = 'estudiantes' | 'cursos' | 'evaluaciones' | 'asistencia' | 'tareas' | 'observaciones' | 'reportes' | 'exportar'

// Subcomponentes para organizar mejor
const TabButton = ({ active, tab, label, onClick }: { active: boolean; tab: Tab; label: string; onClick: (tab: Tab) => void }) => (
  <button 
    className={`tab-button ${active ? 'active' : ''}`} 
    onClick={() => onClick(tab)}
  >
    {label}
  </button>
)

const LoadingState = () => (
  <div className="loading-state">
    <div className="loading-spinner"></div>
    <p>Cargando datos del aula...</p>
  </div>
)

const EmptyState = ({ icon, title, message }: { icon: string; title: string; message: string }) => (
  <div className="empty-state">
    <div className="empty-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{message}</p>
  </div>
)

export default function AulaDetalle() {
  const { id: classroomId } = useParams()
  const [tab, setTab] = useState<Tab>('estudiantes')
  const [students, setStudents] = useState<CacheStudent[]>([])
  const [assessments, setAssessments] = useState<CacheAssessment[]>([])
  const [subjects, setSubjects] = useState<CacheSubject[]>([])
  const [subjectName, setSubjectName] = useState('')
  const [tasks, setTasks] = useState<CacheTask[]>([])
  const [notes, setNotes] = useState<CacheNote[]>([])
  const [gradesMap, setGradesMap] = useState<Record<string, CacheGrade[]>>({})
  const [isLoading, setIsLoading] = useState(true)

  // Estados para cada pestaña
  const [stuName, setStuName] = useState('')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(new Date().toISOString().slice(0,10))
  const [activeAssess, setActiveAssess] = useState<string>('')
  const [gradesDraft, setGradesDraft] = useState<Record<string, string>>({})
  const [selectedSubject, setSelectedSubject] = useState<string>('')
  const [newSubject, setNewSubject] = useState<string>('')
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0,10))
  const [att, setAtt] = useState<Record<string, CacheAttendance['status']>>({})
  const [taskTitle, setTaskTitle] = useState('')
  const [due, setDue] = useState('')
  const [selectedTask, setSelectedTask] = useState<string>('')
  const [noteText, setNoteText] = useState('')
  const [period, setPeriod] = useState(new Date().toISOString().slice(0,7))
  const [summary, setSummary] = useState<any>(null)
  const [dist, setDist] = useState<any>(null)
  const [bins, setBins] = useState(5)
  const [studentForProgress, setStudentForProgress] = useState<string>('')
  const [progress, setProgress] = useState<any[]>([])
  const [outbox, setOutbox] = useState<any[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [refMsg, setRefMsg] = useState('')

  // Cargar datos base
  async function loadBase() {
    setIsLoading(true)
    try {
      const [s, a, subjs, t, n] = await Promise.all([
        db.cache_students.where('classroom_id').equals(classroomId!).toArray(),
        db.cache_assessments.where('classroom_id').equals(classroomId!).toArray(),
        (db as any).cache_subjects?.where('classroom_id').equals(classroomId!).toArray().catch(() => []),
        db.cache_tasks.where('classroom_id').equals(classroomId!).toArray(),
        db.cache_notes.where('classroom_id').equals(classroomId!).toArray()
      ])
      
      setStudents(s)
      setAssessments(a)
      setSubjects(subjs || [])
      setTasks(t)
      setNotes(n)

      // Cargar notas
      const map: Record<string, CacheGrade[]> = {}
      for (const as of a) {
        map[as.id] = await db.cache_grades.where('assessment_id').equals(as.id).toArray()
      }
      setGradesMap(map)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { 
    if (classroomId) loadBase() 
  }, [classroomId])

  // Funciones de estudiantes
  async function refreshStudents() {
    const rows = await getJSON<CacheStudent[]>(`/classrooms/${classroomId}/students`)
    await db.cache_students.bulkPut(rows)
    await loadBase()
  }

  async function addStudent() {
    if (!stuName.trim()) return
    const id = uuid()
    const s: CacheStudent = { id, name: stuName.trim(), classroom_id: classroomId! }
    await enqueue('student', s)
    await cache.student(s)
    setStuName('')
    await loadBase()
  }

  // Funciones de evaluaciones
  async function refreshAssessments() {
    const rows = await getJSON<CacheAssessment[]>(`/classrooms/${classroomId}/assessments`)
    await db.cache_assessments.bulkPut(rows)
    await loadBase()
  }

  async function createAssessment() {
    const id = uuid()
    const a: CacheAssessment = { 
      id, 
      classroom_id: classroomId!, 
      title: title || 'Evaluación', 
      date 
    } as any
    if (selectedSubject) (a as any).subject_id = selectedSubject
    await enqueue('assessment', a)
    await cache.assessment(a)
    setTitle('')
    setActiveAssess(id)
    await loadBase()
  }

  async function addSubject() {
    if (!newSubject.trim()) return
    const id = uuid()
    const subj: CacheSubject = { id, classroom_id: classroomId!, name: newSubject.trim() }
    await enqueue('subject', subj as any)
    await (cache as any).subject?.(subj as any)
    setNewSubject('')
    await loadBase()
  }

  async function saveScore(studentId: string, score: number) {
    if (!activeAssess) { 
      alert('Selecciona una evaluación primero')
      return 
    }
    
    let existing = await db.cache_grades.where({ assessment_id: activeAssess, student_id: studentId }).first()
    if (!existing) {
      const id = uuid()
      const g: CacheGrade = { 
        id, 
        assessment_id: activeAssess, 
        student_id: studentId, 
        score, 
        updated_at: new Date().toISOString(), 
        updated_by_role: 'TEACHER' 
      }
      await enqueue('grade', g)
      await cache.grade(g)
    } else {
      const upd = { id: existing.id, score, updated_by_role: 'TEACHER' }
      await enqueue('grade', upd)
      await db.cache_grades.update(existing.id, { score })
    }
    await loadBase()
  }

  useEffect(() => {
    if (!activeAssess) { 
      setGradesDraft({})
      return 
    }
    const list = gradesMap[activeAssess] || []
    const init: Record<string, string> = {}
    for (const g of list) init[g.student_id] = String(g.score ?? '')
    setGradesDraft(init)
  }, [activeAssess, gradesMap])

  // Funciones de asistencia
  function setStatus(id: string, v: CacheAttendance['status']) { 
    setAtt(p => ({ ...p, [id]: v })) 
  }

  async function saveAttendance() {
    for (const s of students) {
      const status = att[s.id]
      if (!status) continue
      const a: CacheAttendance = { 
        id: uuid(), 
        classroom_id: classroomId!, 
        student_id: s.id, 
        date: attDate, 
        status, 
        updated_by_role: 'TEACHER' 
      }
      await enqueue('attendance', a)
      await cache.attendance(a)
    }
    setAtt({})
  }

  // Funciones de tareas
  async function refreshTasks() {
    const rows = await getJSON<CacheTask[]>(`/classrooms/${classroomId}/tasks`)
    await db.cache_tasks.bulkPut(rows)
    await loadBase()
  }

  async function createTask() {
    const t: CacheTask = { 
      id: uuid(), 
      classroom_id: classroomId!, 
      title: taskTitle || 'Tarea', 
      due_date: due || undefined 
    }
    await enqueue('task', t)
    await cache.task(t)
    setTaskTitle('')
    setDue('')
    await loadBase()
  }

  async function addSubmission(stuId: string) {
    if (!selectedTask) { 
      alert('Selecciona una tarea primero')
      return 
    }
    const sub: CacheSubmission = { 
      id: uuid(), 
      task_id: selectedTask, 
      student_id: stuId, 
      updated_at: new Date().toISOString(), 
      updated_by_role: 'TEACHER' 
    }
    await enqueue('submission', sub)
    await cache.submission(sub)
  }

  // Funciones de observaciones
  async function addNote(stuId?: string) {
    if (!noteText.trim()) return
    const n: CacheNote = { 
      id: uuid(), 
      classroom_id: classroomId!, 
      student_id: stuId, 
      text: noteText.trim(), 
      created_by_role: 'TEACHER', 
      created_at: new Date().toISOString(), 
      updated_at: new Date().toISOString() 
    }
    await enqueue('note', n)
    await cache.note(n)
    setNoteText('')
    await loadBase()
  }

  // Funciones de reportes
  async function loadSummary() {
    try {
      const res = await getJSON(`/reports/summary?classroom=${classroomId}&period=${period}`)
      const normalized = {
        total: res.total ?? res?.counts?.total ?? 0,
        avgScore: res.avgScore ?? res.avg_score ?? null,
      }
      if (normalized.avgScore == null) throw new Error('missing fields')
      setSummary(normalized)
    } catch {
      const start = `${period}-01`
      const end = new Date(new Date(start).setMonth(new Date(start).getMonth() + 1)).toISOString().slice(0,10)
      const students = await db.cache_students.where('classroom_id').equals(classroomId!).toArray().catch(()=>[] as any[])
      const assessments = await db.cache_assessments.where('classroom_id').equals(classroomId!).toArray().catch(()=>[] as any[])
      const inPeriod = assessments.filter(a => {
        const d = (a.date || '').slice(0,10)
        return d >= start && d < end
      })
      const aIds = inPeriod.map(a=>a.id)
      const grades = aIds.length ? await db.cache_grades.where('assessment_id').anyOf(aIds).toArray().catch(()=>[] as any[]) : []
      const avg = grades.length ? (grades.reduce((s,g)=> s + (Number(g.score)||0), 0) / grades.length) : 0
      setSummary({ total: grades.length, avgScore: Math.round(avg*100)/100 })
    }
  }

  async function loadDistribution(assessId: string) { 
    setDist(await getJSON(`/reports/grade-distribution?assessment=${assessId}&bins=${bins}`)) 
  }

  async function loadProgress() { 
    if (studentForProgress) {
      const progressData = await getJSON(`/reports/student/${studentForProgress}/progress?classroom=${classroomId}`)
      setProgress(progressData.series)
    }
  }

  // Funciones de exportación
  function exportGrades() { 
    download(`/export/classroom/${classroomId}/grades.csv`, `grades_${classroomId}.csv`) 
  }

  function exportAttendance() { 
    download(`/export/classroom/${classroomId}/attendance.csv`, `attendance_${classroomId}.csv`) 
  }

  // Outbox
  async function refreshOutbox(){ 
    setOutbox(await db.outbox.orderBy('ts').toArray()) 
  }

  useEffect(() => { 
    refreshOutbox() 
  }, [])

  async function doRefreshAll() {
    if (!classroomId) return
    setRefreshing(true)
    try {
      const r = await refreshClassroomFromAPI(classroomId)
      setRefMsg(`Actualizado: estudiantes:${r.students}, evaluaciones:${r.assessments}, notas:${r.grades}, asistencia:${r.attendance}, tareas:${r.tasks}, entregas:${r.submissions}, observaciones:${r.notes}`)
      await loadBase()
    } finally {
      setRefreshing(false)
      setTimeout(() => setRefMsg(''), 4000)
    }
  }

  useEffect(() => {
    if (classroomId) { 
      doRefreshAll().catch(() => {}) 
    }
  }, [classroomId])

  if (isLoading) {
    return <LoadingState />
  }

  return (
    <div className="aula-detalle-page">
      <div className="page-header">
        <h1>Gestión del Aula</h1>
        <p>Administra estudiantes, evaluaciones, asistencia y más para este aula</p>
      </div>

      <div className="controls-bar">
        <div className="tabs-container">
          <div className="tabs">
            <TabButton active={tab === 'estudiantes'} tab="estudiantes" label={<><Icon name="users" className="tab-icon" /> Estudiantes</>} onClick={setTab} />
            <TabButton active={tab === 'cursos'} tab="cursos" label={<><Icon name="books" className="tab-icon" /> Cursos</>} onClick={setTab} />
            <TabButton active={tab === 'evaluaciones'} tab="evaluaciones" label={<><Icon name="clipboard-list" className="tab-icon" /> Evaluaciones</>} onClick={setTab} />
            <TabButton active={tab === 'asistencia'} tab="asistencia" label={<><Icon name="check-circle" className="tab-icon" /> Asistencia</>} onClick={setTab} />
            <TabButton active={tab === 'tareas'} tab="tareas" label={<><Icon name="tasks" className="tab-icon" /> Tareas</>} onClick={setTab} />
            <TabButton active={tab === 'observaciones'} tab="observaciones" label={<><Icon name="sticky-note" className="tab-icon" /> Observaciones</>} onClick={setTab} />
            <TabButton active={tab === 'reportes'} tab="reportes" label={<><Icon name="chart-bar" className="tab-icon" /> Reportes</>} onClick={setTab} />
            <TabButton active={tab === 'exportar'} tab="exportar" label={<><Icon name="export" className="tab-icon" /> Exportar</>} onClick={setTab} />
          </div>
        </div>

        <div className="global-actions">
          <button 
            className="btn btn-secondary" 
            onClick={doRefreshAll} 
            disabled={refreshing}
          >
            <Icon name="refresh" className="btn-icon" />
            {refreshing ? 'Actualizando...' : 'Refrescar desde API'}
          </button>
          {refMsg && <span className="refresh-message">{refMsg}</span>}
        </div>
      </div>

      <div className="tab-content">
        {/* Pestaña Estudiantes */}
        {tab === 'estudiantes' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Gestión de Estudiantes</h2>
              <p>Agrega nuevos estudiantes o actualiza la lista desde la API</p>
            </div>
            
            <div className="panel-actions">
              <div className="action-group">
                <input
                  className="form-input"
                  placeholder="Nombre del estudiante"
                  value={stuName}
                  onChange={e => setStuName(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addStudent()}
                />
                <button className="btn btn-primary" onClick={addStudent}>
                  <Icon name="plus" className="btn-icon" />
                  Agregar
                </button>
                <button className="btn btn-secondary" onClick={refreshStudents}>
                  <Icon name="refresh" className="btn-icon" />
                  Refrescar API
                </button>
              </div>
            </div>

            <div className="panel-content">
              {students.length === 0 ? (
                <EmptyState 
                  icon={<Icon name="users" className="empty-icon" />}
                  title="No hay estudiantes"
                  message="Agrega estudiantes para comenzar a gestionar esta aula"
                />
              ) : (
                <div className="students-grid">
                  {students.map(s => (
                    <div key={s.id} className="student-card">
                      <div className="student-avatar"><Icon name="user" className="avatar-icon" /></div>
                      <div className="student-info">
                        <h4>{s.name}</h4>
                        <span className="student-id">ID: {s.id.slice(0, 8)}...</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pestaña Cursos */}
        {tab === 'cursos' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Gestión de Cursos/Materias</h2>
              <p>Administra las materias o cursos de este aula</p>
            </div>
            
            <div className="panel-actions">
              <div className="action-group">
                <input
                  className="form-input"
                  placeholder="Nombre de la materia o curso"
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addSubject()}
                />
                <button className="btn btn-primary" onClick={addSubject}>
                  <Icon name="plus" className="btn-icon" />
                  Agregar Materia
                </button>
              </div>
            </div>

            <div className="panel-content">
              {subjects.length === 0 ? (
                <EmptyState 
                  icon={<Icon name="books" className="empty-icon" />}
                  title="No hay materias"
                  message="Agrega materias o cursos para organizar las evaluaciones"
                />
              ) : (
                <div className="subjects-grid">
                  {subjects.map(s => (
                    <div key={s.id} className="subject-card">
                      <div className="subject-icon"><Icon name="book" className="subject-icon" /></div>
                      <div className="subject-info">
                        <h4>{s.name}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pestaña Evaluaciones */}
        {tab === 'evaluaciones' && (
          <div className="tab-panel">
            <div className="panel-header">
              <h2>Gestión de Evaluaciones</h2>
              <p>Crea evaluaciones y registra calificaciones de estudiantes</p>
            </div>
            
            <div className="panel-actions">
              <div className="action-group vertical">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Materia</label>
                    <select 
                      className="form-select" 
                      value={selectedSubject} 
                      onChange={e => setSelectedSubject(e.target.value)}
                    >
                      <option value="">-- Todas las materias --</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Título</label>
                    <input
                      className="form-input"
                      placeholder="Título de la evaluación"
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Fecha</label>
                    <input
                      className="form-input"
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <button className="btn btn-primary" onClick={createAssessment}>
                      <Icon name="plus" className="btn-icon" />
                      Nueva Evaluación
                    </button>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Evaluación Activa</label>
                    <select 
                      className="form-select" 
                      value={activeAssess} 
                      onChange={e => setActiveAssess(e.target.value)}
                    >
                      <option value="">-- Selecciona una evaluación --</option>
                      {assessments
                        .filter(a => !selectedSubject || (a as any).subject_id === selectedSubject)
                        .map(a => (
                          <option key={a.id} value={a.id}>{a.title}</option>
                        ))
                      }
                    </select>
                  </div>

                  <div className="form-group">
                    <button className="btn btn-secondary" onClick={refreshAssessments}>
                      <Icon name="refresh" className="btn-icon" />
                      Refrescar API
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="panel-content">
              {activeAssess ? (
                <div className="grades-section">
                  <div className="section-header">
                    <h3>Calificaciones - {assessments.find(a => a.id === activeAssess)?.title}</h3>
                    <p>Registra las notas para cada estudiante (0-20)</p>
                  </div>
                  
                  <div className="grades-table-container">
                    <table className="grades-table">
                      <thead>
                        <tr>
                          <th>Estudiante</th>
                          <th>Calificación</th>
                          <th>Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map(s => (
                          <tr key={s.id}>
                            <td className="student-cell">
                              <div className="student-info">
                                <Icon name="user" className="student-avatar" />
                                {s.name}
                              </div>
                            </td>
                            <td className="grade-cell">
                              <div className="grade-input-container">
                                <input
                                  type="number"
                                  min={0}
                                  max={20}
                                  step="0.1"
                                  className="grade-input"
                                  value={gradesDraft[s.id] ?? ''}
                                  onChange={(e) => {
                                    const v = e.currentTarget.value
                                    setGradesDraft(d => ({ ...d, [s.id]: v }))
                                  }}
                                  placeholder="0-20"
                                />
                                <span className="grade-max">/20</span>
                              </div>
                            </td>
                            <td className="action-cell">
                              <button 
                                className="btn btn-primary btn-sm"
                                onClick={() => saveScore(s.id, Number(gradesDraft[s.id] ?? 0))}
                              >
                                <Icon name="save" className="btn-icon" />
                                Guardar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <EmptyState 
                  icon={<Icon name="clipboard-list" className="empty-icon" />}
                  title="Selecciona una evaluación"
                  message="Selecciona una evaluación existente o crea una nueva para comenzar a calificar"
                />
              )}
            </div>
          </div>
        )}

        {/* Las demás pestañas seguirían la misma estructura... */}
      </div>
    </div>
  )
}