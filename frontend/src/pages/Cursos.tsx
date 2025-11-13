import '@/styles/pages/cursos.css'
import { useEffect, useState } from 'react'
import { db, CacheClassroom, CacheSubject } from '@data/db'
import { enqueue, cache } from '@data/local'
import { v4 as uuid } from 'uuid'
import Icon from '@/components/Icon'

export default function Cursos() {
  const [classrooms, setClassrooms] = useState<CacheClassroom[]>([])
  const [subjectsBy, setSubjectsBy] = useState<Record<string, CacheSubject[]>>({})
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [addingSubject, setAddingSubject] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      const cls = await db.cache_classrooms.toArray()
      setClassrooms(cls)
      
      const by: Record<string, CacheSubject[]> = {}
      for (const c of cls) {
        by[c.id] = await (db as any).cache_subjects?.where('classroom_id').equals(c.id).toArray().catch(() => []) || []
      }
      setSubjectsBy(by)
    } catch (error) {
      console.error('Error loading classrooms and subjects:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { 
    load() 
  }, [])

  async function add(classroomId: string) {
    const name = (draft[classroomId] || '').trim()
    if (!name) return

    setAddingSubject(classroomId)
    try {
      const subject: CacheSubject = { 
        id: uuid(), 
        classroom_id: classroomId, 
        name 
      }
      await enqueue('subject', subject as any)
      await (cache as any).subject?.(subject as any)
      setDraft(d => ({ ...d, [classroomId]: '' }))
      await load()
    } catch (error) {
      console.error('Error adding subject:', error)
      alert('Error al agregar la materia')
    } finally {
      setAddingSubject(null)
    }
  }

  const handleKeyPress = (classroomId: string, e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      add(classroomId)
    }
  }

  const totalSubjects = Object.values(subjectsBy).reduce((total, subjects) => total + subjects.length, 0)

  return (
    <div className="cursos-page">
      <div className="page-header">
        <h1>Gestión de Cursos y Materias</h1>
        <p>Administra las materias por aula. Los cambios se guardan localmente y se sincronizan después.</p>
      </div>

      <div className="stats-card">
        <div className="stat-item">
          <div className="stat-icon"><Icon name="classroom" /></div>
          <div className="stat-info">
            <div className="stat-value">{classrooms.length}</div>
            <div className="stat-label">Aulas Totales</div>
          </div>
        </div>
        <div className="stat-item">
          <div className="stat-icon"><Icon name="book" /></div>
          <div className="stat-info">
            <div className="stat-value">{totalSubjects}</div>
            <div className="stat-label">Materias Totales</div>
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando aulas y materias...</p>
        </div>
      ) : classrooms.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><Icon name="classroom" /></div>
          <h3>No hay aulas disponibles</h3>
          <p>Primero necesitas crear aulas para poder agregar materias.</p>
          <a href="/aulas" className="btn btn-primary">
            <Icon name="plus" className="btn-icon" />
            Crear Primera Aula
          </a>
        </div>
      ) : (
        <div className="classrooms-grid">
          {classrooms.map(classroom => {
            const classroomSubjects = subjectsBy[classroom.id] || []
            const isAdding = addingSubject === classroom.id
            
            return (
              <div key={classroom.id} className="classroom-card">
                <div className="classroom-header">
                  <div className="classroom-icon"><Icon name="classroom" /></div>
                  <div className="classroom-info">
                    <a href={`/aulas/${classroom.id}`} className="classroom-name">
                      {classroom.name}
                    </a>
                    <span className="subjects-count">
                      {classroomSubjects.length} {classroomSubjects.length === 1 ? 'materia' : 'materias'}
                    </span>
                  </div>
                </div>

                <div className="subjects-section">
                  <div className="section-header">
                    <h4>Materias del Aula</h4>
                  </div>
                  
                  {classroomSubjects.length === 0 ? (
                    <div className="empty-subjects">
                      <span className="empty-icon"><Icon name="book" /></span>
                      <p>No hay materias en este aula</p>
                    </div>
                  ) : (
                    <div className="subjects-list">
                      {classroomSubjects.map(subject => (
                        <div key={subject.id} className="subject-item">
                          <span className="subject-icon"><Icon name="book" /></span>
                          <span className="subject-name">{subject.name}</span>
                          <span className="subject-status">
                            {subject.synced ? '✅' : '🔄'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="add-subject-form">
                  <div className="form-group">
                    <label className="form-label">Agregar Nueva Materia</label>
                    <div className="input-group">
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Ej: Matemáticas, Ciencias, Historia..."
                        value={draft[classroom.id] || ''}
                        onChange={e => setDraft(d => ({ ...d, [classroom.id]: e.target.value }))}
                        onKeyPress={e => handleKeyPress(classroom.id, e)}
                        disabled={isAdding}
                      />
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => add(classroom.id)}
                        disabled={!draft[classroom.id]?.trim() || isAdding}
                      >
                        {isAdding ? (
                          <>
                            <span className="loading-spinner-small"></span>
                            Agregando...
                          </>
                        ) : (
                          <>
                            <Icon name="plus" className="btn-icon" />
                            Agregar
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="info-card">
        <div className="info-header">
          <h3>💡 Sobre las Materias</h3>
        </div>
        <div className="info-content">
          <div className="info-item">
            <strong>Organización:</strong> Las materias te ayudan a organizar las evaluaciones y contenidos por área de estudio.
          </div>
          <div className="info-item">
            <strong>Sincronización:</strong> Las materias nuevas se guardan localmente y se sincronizan automáticamente cuando hay conexión.
          </div>
          <div className="info-item">
            <strong>Uso:</strong> Al crear evaluaciones, podrás asignarlas a una materia específica para mejor organización.
          </div>
        </div>
      </div>
    </div>
  )
}
