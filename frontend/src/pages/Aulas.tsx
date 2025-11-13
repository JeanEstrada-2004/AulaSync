import { useEffect, useState } from 'react'
import { db, CacheClassroom } from '@data/db'
import { createClassroom } from '@data/repositories/classrooms'
import { getJSON } from '@services/api'
import { refreshClassroomFromAPI } from '@services/refresh'
import '@/styles/pages/aulas.css'
import Icon from '@/components/Icon'

export default function Aulas() {
  const [items, setItems] = useState<CacheClassroom[]>([])
  const [name, setName] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [refreshingClassroom, setRefreshingClassroom] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    try {
      if (db.cache_classrooms) {
        setItems(await db.cache_classrooms.toArray())
      } else {
        setItems([])
      }
    } catch (e) {
      console.error('Error leyendo cache_classrooms', e)
      setItems([])
    } finally {
      setIsLoading(false)
    }
    
    const s = await db.settings.get('singleton')
    setTeacherId(s?.teacherId || '')
  }

  useEffect(() => { 
    load() 
  }, [])

  // Auto-refresco inicial
  useEffect(() => {
    (async () => {
      const s = await db.settings.get('singleton')
      if (s?.teacherId) {
        try { 
          await refresh() 
        } catch {} 
      }
    })()
  }, [])

  async function refresh() {
    const s = await db.settings.get('singleton')
    if (!s?.teacherId) { 
      alert('Configura el Teacher ID en Settings')
      return 
    }
    
    setIsLoading(true)
    try {
      const data = await getJSON<CacheClassroom[]>(`/classrooms?teacher=${s.teacherId}`)
      await db.cache_classrooms.bulkPut(data)
      await load()
    } finally {
      setIsLoading(false)
    }
  }

  async function add() {
    if (!name.trim()) return
    
    const s = await db.settings.get('singleton')
    if (!s?.teacherId) { 
      alert('Configura teacherId en Settings antes de crear aulas')
      return 
    }
    
    await createClassroom(name.trim(), s.teacherId)
    setName('')
    await load()
  }

  async function refreshSingleClassroom(classroomId: string) {
    setRefreshingClassroom(classroomId)
    try {
      const r = await refreshClassroomFromAPI(classroomId)
      alert(`Aula actualizada: estudiantes:${r.students}, evaluaciones:${r.assessments}, notas:${r.grades}, tareas:${r.tasks}, entregas:${r.submissions}, asistencia:${r.attendance}, observaciones:${r.notes}`)
    } finally {
      setRefreshingClassroom(null)
    }
  }

  const hasTeacherId = Boolean(teacherId)

  return (
    <div className="aulas-page">
      <div className="page-header">
        <h1>Gestión de Aulas</h1>
        <p>Administra tus aulas educativas y sincroniza datos con el servidor</p>
      </div>

      <div className="teacher-info-card">
        <div className="teacher-info">
          <div className="teacher-label">
            <Icon name="users" className="teacher-icon" />
            ID del Docente:
          </div>
          <div className={`teacher-id ${hasTeacherId ? 'configured' : 'not-configured'}`}>
            {hasTeacherId ? teacherId : 'No configurado'}
          </div>
        </div>
        {!hasTeacherId && (
          <a href="/settings" className="configure-link">
            <Icon name="settings" className="btn-icon" />
            Configurar Teacher ID
          </a>
        )}
      </div>

      <div className="info-card">
        <div className="info-header">
          <h3>Instrucciones de Uso</h3>
        </div>
        <div className="info-content">
          <div className="instruction-item">
            <Icon name="plus" className="instruction-icon" />
            <div>
              <strong>Crear aula (offline):</strong> Crea un aula en el dispositivo y la encola para sincronizar (usa el <em>Teacher ID</em> de Settings).
            </div>
          </div>
          <div className="instruction-item">
            <Icon name="refresh" className="instruction-icon" />
            <div>
              <strong>Refrescar desde API:</strong> Trae aulas del backend para el <em>Teacher ID</em> configurado y actualiza la caché local.
            </div>
          </div>
          <div className="instruction-item">
            <Icon name="download" className="instruction-icon" />
            <div>
              <strong>Refrescar aula individual:</strong> Trae alumnos, evaluaciones, notas, asistencia, tareas y observaciones de esa aula específica.
            </div>
          </div>
          <div className="instruction-item">
            <Icon name="sync" className="instruction-icon" />
            <div>
              <strong>Sincronizar cambios:</strong> Usa la barra inferior para <strong>Sincronizar ahora</strong> y enviar los cambios pendientes al servidor.
            </div>
          </div>
        </div>
      </div>

      <div className="actions-card">
        <div className="actions-header">
          <h3>Acciones Rápidas</h3>
        </div>
        <div className="actions-content">
          <div className="action-group">
            <div className="form-group">
              <label className="form-label">Nombre del Aula</label>
              <input
                className="form-input"
                placeholder="Ej: 5A Primaria, 3B Secundaria..."
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && add()}
              />
            </div>
            <button 
              className="btn btn-primary" 
              onClick={add}
              disabled={!name.trim() || !hasTeacherId}
            >
              <Icon name="plus" className="btn-icon" />
              Crear Aula (Offline)
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={refresh}
              disabled={!hasTeacherId}
            >
              <Icon name="refresh" className="btn-icon" />
              Refrescar desde API
            </button>
          </div>
        </div>
      </div>

      <div className="classrooms-section">
        <div className="section-header">
          <h2>Mis Aulas</h2>
          <span className="classroom-count">{items.length} aula(s)</span>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Cargando aulas...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <Icon name="school" className="empty-icon" />
            <h3>No hay aulas disponibles</h3>
            <p>
              {hasTeacherId 
                ? "Crea una nueva aula o refresca desde la API para comenzar."
                : "Configura tu Teacher ID en Settings para poder crear o cargar aulas."
              }
            </p>
            {!hasTeacherId && (
              <a href="/settings" className="btn btn-primary">
                <Icon name="settings" className="btn-icon" />
                Configurar Teacher ID
              </a>
            )}
          </div>
        ) : (
          <div className="classrooms-grid">
            {items.map(classroom => (
              <div key={classroom.id} className="classroom-card">
                <div className="classroom-header">
                  <Icon name="school" className="classroom-icon" />
                  <div className="classroom-info">
                    <h3 className="classroom-name">{classroom.name}</h3>
                    <span className="classroom-id">ID: {classroom.id.slice(0, 8)}...</span>
                  </div>
                </div>
                
                <div className="classroom-actions">
                  <a 
                    href={`/aulas/${classroom.id}`} 
                    className="btn btn-primary btn-sm"
                  >
                    <Icon name="eye" className="btn-icon" />
                    Ver Detalles
                  </a>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => refreshSingleClassroom(classroom.id)}
                    disabled={refreshingClassroom === classroom.id}
                  >
                    {refreshingClassroom === classroom.id ? (
                      <>
                        <span className="loading-spinner-small"></span>
                        Actualizando...
                      </>
                    ) : (
                      <>
                        <Icon name="download" className="btn-icon" />
                        Refrescar Datos
                      </>
                    )}
                  </button>
                </div>
                
                <div className="classroom-footer">
                  <span className="sync-status">
                    {classroom.synced ? (
                      <>
                        <Icon name="check" className="sync-icon" />
                        Sincronizado
                      </>
                    ) : (
                      <>
                        <Icon name="sync" className="sync-icon" />
                        Pendiente de sync
                      </>
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}