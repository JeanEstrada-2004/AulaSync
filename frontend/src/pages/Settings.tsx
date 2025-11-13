import { useEffect, useMemo, useState } from 'react'
import { db, CacheClassroom, CacheStudent, CacheAssessment, CacheGrade } from '@data/db'
import { getJSON, postJSON } from '@services/api'
import { enqueue, cache } from '@data/local'
import '@/styles/pages/settings.css'
import { v4 as uuid } from 'uuid'

export default function Settings() {
  const [apiUrl, setApiUrl] = useState('')
  const [syncToken, setSyncToken] = useState('')
  const [teacherId, setTeacherId] = useState('')
  const [status, setStatus] = useState('')
  const [activeTab, setActiveTab] = useState<'config' | 'demo' | 'tools'>('config')
  const [isLoading, setIsLoading] = useState(false)

  const isUuid = useMemo(
    () => (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i).test(teacherId || ''),
    [teacherId]
  )

  useEffect(() => {
    (async () => {
      const s = await db.settings.get('singleton')
      setApiUrl(s?.apiUrl || import.meta.env.VITE_API_URL)
      setSyncToken(s?.syncToken || '')
      setTeacherId(s?.teacherId || '')
    })()
  }, [])

  async function save() {
    setIsLoading(true)
    try {
      await db.settings.put({ id: 'singleton', apiUrl, syncToken, teacherId } as any)
      setStatus('Configuración guardada exitosamente')
      setTimeout(() => setStatus(''), 3000)
    } catch (error) {
      setStatus('Error al guardar la configuración')
    } finally {
      setIsLoading(false)
    }
  }

  async function test() {
    setIsLoading(true)
    try {
      await db.settings.put({ id: 'singleton', apiUrl, syncToken, teacherId } as any)
      const res = await getJSON<{ ok: boolean }>('/health')
      setStatus(res?.ok ? '✅ Conexión con el servidor establecida' : '⚠️ Respuesta inesperada del servidor')
    } catch (e) {
      setStatus('❌ Error de conexión - Verifica la URL y tu conexión a internet')
    } finally {
      setIsLoading(false)
    }
  }

  async function createDemoTeacher() {
    setIsLoading(true)
    try {
      const tId = uuid()
      const email = `doc+${tId.slice(0, 8)}@demo.edu`
      await db.settings.put({ id: 'singleton', apiUrl, syncToken, teacherId: tId } as any)
      await enqueue('teacher', {
        id: tId,
        name: 'Docente Demo',
        email,
        password: 'demo123',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      setTeacherId(tId)
      setStatus(`👨‍🏫 Docente demo creado (ID: ${tId.slice(0, 8)}...). Usa el botón de sincronización para enviar los datos.`)
    } catch (error) {
      setStatus('❌ Error al crear docente demo')
    } finally {
      setIsLoading(false)
    }
  }

  async function createDemoPackage() {
    setIsLoading(true)
    try {
      // Garantiza teacherId válido; si no hay, crea uno y encola el teacher
      let tId = teacherId
      if (!isUuid) {
        tId = uuid()
        await db.settings.put({ id: 'singleton', apiUrl, syncToken, teacherId: tId } as any)
        await enqueue('teacher', {
          id: tId,
          name: 'Docente Demo',
          email: `doc+${tId.slice(0, 8)}@demo.edu`,
          password: 'demo123',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        setTeacherId(tId)
      }

      // Aula demo
      const classId = uuid()
      const classroom: CacheClassroom = { id: classId, name: 'Demo A', teacher_id: tId }
      await enqueue('classroom', classroom)
      await cache.classroom(classroom)

      // 5 estudiantes
      const students: CacheStudent[] = Array.from({ length: 5 }).map((_, i) => ({
        id: uuid(),
        name: `Alumno ${i + 1}`,
        classroom_id: classId
      }))
      for (const s of students) { await enqueue('student', s); await cache.student(s) }

      // 1 evaluación
      const assessId = uuid()
      const assessment: CacheAssessment = {
        id: assessId,
        classroom_id: classId,
        title: 'Práctica 1',
        date: new Date().toISOString()
      }
      await enqueue('assessment', assessment)
      await cache.assessment(assessment)

      // Notas 0–20
      const now = new Date().toISOString()
      const grades: CacheGrade[] = students.map((s) => ({
        id: uuid(),
        assessment_id: assessId,
        student_id: s.id,
        score: Math.round((11 + Math.random() * 9) * 10) / 10,
        updated_at: now,
        updated_by_role: 'TEACHER'
      }))
      for (const g of grades) { await enqueue('grade', g); await cache.grade(g) }

      setStatus('📦 Paquete demo creado exitosamente. Usa la sincronización para enviar los datos y luego refresca desde API.')
    } catch (error) {
      setStatus('❌ Error al crear paquete demo')
    } finally {
      setIsLoading(false)
    }
  }

  async function testBatch() {
    setIsLoading(true)
    try {
      const s = await db.settings.get('singleton')
      if (!s?.teacherId) { 
        setStatus('⚠️ Configura un Teacher ID o crea un docente demo primero')
        return 
      }
      const result = await postJSON('/sync/batch', {
        ops: [{ entity: 'teacher', payload: { id: s.teacherId, updated_at: new Date().toISOString() } }]
      }, true)
      setStatus(`✅ Sincronización batch exitosa (procesados: ${result.processed}, errores: ${(result.errors || []).length})`)
    } catch (e: any) {
      console.warn(e)
      setStatus(`❌ Error en sincronización batch: ${e?.status || 'Verifica la conexión'}`)
    } finally {
      setIsLoading(false)
    }
  }

  async function clearLocal() {
    if (!confirm('¿Estás seguro de que deseas limpiar toda la caché local? Esta acción no se puede deshacer.')) {
      return
    }

    setIsLoading(true)
    try {
      await db.cache_classrooms.clear(); 
      await db.cache_students.clear(); 
      await db.cache_assessments.clear();
      await db.cache_grades.clear(); 
      await db.cache_attendance.clear(); 
      await db.cache_tasks.clear();
      await db.cache_submissions.clear(); 
      await db.cache_notes.clear(); 
      await db.outbox.clear();
      setStatus('🗑️ Caché local y datos pendientes limpiados exitosamente')
    } catch (e) {
      setStatus('❌ Error al limpiar la caché local')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Configuración del Sistema</h1>
        <p>Panel de administración para configuración API, datos demo y herramientas de desarrollo</p>
      </div>

      <div className="tabs-container">
        <div className="tabs">
          <button 
            className={`tab-button ${activeTab === 'config' ? 'active' : ''}`}
            onClick={() => setActiveTab('config')}
          >
            ⚙️ Configuración
          </button>
          <button 
            className={`tab-button ${activeTab === 'demo' ? 'active' : ''}`}
            onClick={() => setActiveTab('demo')}
          >
            🧪 Datos Demo
          </button>
          <button 
            className={`tab-button ${activeTab === 'tools' ? 'active' : ''}`}
            onClick={() => setActiveTab('tools')}
          >
            🛠️ Herramientas
          </button>
        </div>
      </div>

      {status && (
        <div className={`status-banner ${status.includes('❌') ? 'error' : status.includes('⚠️') ? 'warning' : 'success'}`}>
          {status}
        </div>
      )}

      <div className="tab-content">
        {activeTab === 'config' && (
          <div className="config-card">
            <div className="card-header">
              <h2>Configuración de API</h2>
              <p>Configura los parámetros de conexión con el servidor</p>
            </div>
            
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">URL de la API</label>
                <input 
                  type="text"
                  className="form-input"
                  value={apiUrl}
                  onChange={e => setApiUrl(e.target.value)}
                  placeholder="https://api.ejemplo.com"
                />
                <div className="form-hint">
                  Endpoint base para todas las peticiones del sistema
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Token de Sincronización</label>
                <input 
                  type="text"
                  className="form-input"
                  value={syncToken}
                  onChange={e => setSyncToken(e.target.value)}
                  placeholder="Token de autenticación"
                />
                <div className="form-hint">
                  Token proporcionado por el administrador del sistema
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">ID del Docente</label>
                <input 
                  type="text"
                  className={`form-input ${teacherId && !isUuid ? 'error' : ''}`}
                  value={teacherId}
                  onChange={e => setTeacherId(e.target.value)}
                  placeholder="UUID del docente"
                />
                {teacherId && !isUuid && (
                  <div className="error-message">
                    El ID debe ser un UUID válido
                  </div>
                )}
                <div className="form-hint">
                  Identificador único del docente (formato UUID)
                </div>
              </div>
            </div>

            <div className="card-actions">
              <button 
                className="btn btn-primary"
                onClick={save}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="loading-spinner-small"></span>
                    Guardando...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">💾</span>
                    Guardar Configuración
                  </>
                )}
              </button>
              
              <button 
                className="btn btn-secondary"
                onClick={test}
                disabled={isLoading}
              >
                <span className="btn-icon">🔍</span>
                Probar Conexión
              </button>
            </div>
          </div>
        )}

        {activeTab === 'demo' && (
          <div className="demo-cards">
            <div className="demo-card">
              <div className="demo-header">
                <div className="demo-icon">👨‍🏫</div>
                <div className="demo-info">
                  <h3>Docente Demo</h3>
                  <p>Crea un usuario docente de prueba con datos básicos</p>
                </div>
              </div>
              <div className="demo-content">
                <p>Genera un docente demo con:</p>
                <ul>
                  <li>ID único automático</li>
                  <li>Credenciales de acceso</li>
                  <li>Datos encolados para sincronización</li>
                </ul>
              </div>
              <button 
                className="btn btn-primary"
                onClick={createDemoTeacher}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="loading-spinner-small"></span>
                    Creando...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">👨‍🏫</span>
                    Crear Docente Demo
                  </>
                )}
              </button>
            </div>

            <div className="demo-card">
              <div className="demo-header">
                <div className="demo-icon">📦</div>
                <div className="demo-info">
                  <h3>Paquete Completo Demo</h3>
                  <p>Datos completos para pruebas y demostración</p>
                </div>
              </div>
              <div className="demo-content">
                <p>Incluye:</p>
                <ul>
                  <li>Aula demo con 5 estudiantes</li>
                  <li>Evaluación con calificaciones</li>
                  <li>Datos listos para sincronizar</li>
                  <li>Perfecto para pruebas iniciales</li>
                </ul>
              </div>
              <button 
                className="btn btn-primary"
                onClick={createDemoPackage}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="loading-spinner-small"></span>
                    Creando...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">📦</span>
                    Crear Paquete Demo
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'tools' && (
          <div className="tools-card">
            <div className="card-header">
              <h2>Herramientas de Desarrollo</h2>
              <p>Utilidades para pruebas y mantenimiento del sistema</p>
            </div>

            <div className="tools-grid">
              <div className="tool-item">
                <div className="tool-icon">🔄</div>
                <div className="tool-info">
                  <h4>Probar Sincronización</h4>
                  <p>Envía una operación de prueba al servidor</p>
                </div>
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={testBatch}
                  disabled={isLoading}
                >
                  Ejecutar
                </button>
              </div>

              <div className="tool-item warning">
                <div className="tool-icon">🗑️</div>
                <div className="tool-info">
                  <h4>Limpiar Caché Local</h4>
                  <p>Elimina todos los datos locales (irreversible)</p>
                </div>
                <button 
                  className="btn btn-danger btn-sm"
                  onClick={clearLocal}
                  disabled={isLoading}
                >
                  Limpiar
                </button>
              </div>
            </div>

            <div className="warning-section">
              <div className="warning-icon">⚠️</div>
              <div className="warning-content">
                <h4>Acciones de Alto Impacto</h4>
                <p>Estas herramientas están diseñadas para desarrollo y pruebas. Algunas acciones pueden afectar el funcionamiento normal de la aplicación.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}