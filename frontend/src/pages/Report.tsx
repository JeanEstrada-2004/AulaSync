import '@/styles/pages/report.css'
import { useEffect, useState } from 'react'
import { getJSON } from '@services/api'
import { listClassrooms } from '@data/repositories/classrooms'
import { db } from '@data/db'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts'
import Icon from '@/components/Icon'

export default function Report() {
  const [classroomId, setClassroomId] = useState<string>('')
  const [classrooms, setClassrooms] = useState<any[]>([])
  const [period, setPeriod] = useState<string>(new Date().toISOString().slice(0,7))
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'summary' | 'progress' | 'distribution'>('summary')

  function normalizeSummary(src: any) {
    if (!src) return null
    const avg = src.avg_score ?? src.avgScore ?? null
    const pct = src.pct_completed ?? src.pctCompleted ?? null
    const time = src.total_time ?? src.totalTime ?? 0
    return { 
      avg_score: typeof avg === 'number' ? avg : null, 
      pct_completed: typeof pct === 'number' ? pct : null, 
      total_time: time 
    }
  }

  async function computeLocalSummary(classId: string, ym: string) {
    const start = `${ym}-01`
    const end = new Date(new Date(start).setMonth(new Date(start).getMonth() + 1))
      .toISOString().slice(0,10)
    const studentsCount = await db.cache_students.where('classroom_id').equals(classId).count().catch(()=>0)
    const assessments = await db.cache_assessments.where('classroom_id').equals(classId).toArray().catch(()=>[] as any[])
    const inPeriod = assessments.filter(a => {
      const d = (a.date || '').slice(0,10)
      return d >= start && d < end
    })
    const assessIds = inPeriod.map(a => a.id)
    const grades = assessIds.length
      ? await db.cache_grades.where('assessment_id').anyOf(assessIds).toArray().catch(()=>[] as any[])
      : []
    const avg = grades.length ? (grades.reduce((s,g)=> s + (Number(g.score)||0), 0) / grades.length) : 0
    const expected = Math.max(1, studentsCount * inPeriod.length)
    const pct = expected ? (grades.length / expected) : 0
    
    // Calcular distribución de notas
    const gradeDistribution = [0, 0, 0, 0, 0] // 0-4, 5-9, 10-14, 15-19, 20
    grades.forEach(grade => {
      const score = Number(grade.score) || 0
      if (score <= 4) gradeDistribution[0]++
      else if (score <= 9) gradeDistribution[1]++
      else if (score <= 14) gradeDistribution[2]++
      else if (score <= 19) gradeDistribution[3]++
      else gradeDistribution[4]++
    })

    return { 
      avg_score: Math.round(avg*100)/100, 
      pct_completed: Math.round(pct*100)/100, 
      total_time: 0,
      grade_distribution: gradeDistribution,
      total_students: studentsCount,
      total_assessments: inPeriod.length,
      total_grades: grades.length
    }
  }

  useEffect(() => {
    (async () => {
      setIsLoading(true)
      const cls = await listClassrooms()
      setClassrooms(cls)
      if (cls && cls.length > 0) setClassroomId(cls[0].id)
      setIsLoading(false)
    })()
  }, [])

  useEffect(() => {
    (async () => {
      setError('')
      if (!classroomId) return
      
      setIsLoading(true)
      try {
        const res = await getJSON(`/reports/summary?classroom=${classroomId}&period=${period}`)
        const norm = normalizeSummary(res)
        if (!norm || norm.avg_score === null || norm.pct_completed === null) {
          const local = await computeLocalSummary(classroomId, period)
          setData(local)
        } else {
          setData(norm)
        }
      } catch (e:any) {
        // Fallback offline: calcula desde IndexedDB
        const local = await computeLocalSummary(classroomId, period)
        setData(local)
        setError('Mostrando datos locales (modo offline)')
        console.warn('Datos remotos no disponibles; usando datos locales', e)
      } finally {
        setIsLoading(false)
      }
    })()
  }, [classroomId, period])

  const summaryChartData = [
    { name: 'Promedio', value: data?.avg_score ?? 0 },
    { name: '% Completado', value: (data?.pct_completed ?? 0) * 100 },
  ]

  const distributionChartData = [
    { name: '0-4', value: data?.grade_distribution?.[0] || 0 },
    { name: '5-9', value: data?.grade_distribution?.[1] || 0 },
    { name: '10-14', value: data?.grade_distribution?.[2] || 0 },
    { name: '15-19', value: data?.grade_distribution?.[3] || 0 },
    { name: '20', value: data?.grade_distribution?.[4] || 0 },
  ]

  const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']

  const selectedClassroom = classrooms.find(c => c.id === classroomId)

  return (
    <div className="reports-page">
      <div className="page-header">
        <h1>Reportes y Análisis</h1>
        <p>Métricas y estadísticas del rendimiento académico</p>
      </div>

      <div className="controls-card">
        <div className="controls-grid">
          <div className="control-group">
            <label className="control-label">Aula</label>
            <select 
              className="control-select"
              value={classroomId} 
              onChange={e => setClassroomId(e.target.value)}
              disabled={isLoading}
            >
              {classrooms.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label className="control-label">Período</label>
            <input
              type="month"
              className="control-input"
              value={period}
              onChange={e => setPeriod(e.target.value)}
              disabled={isLoading}
            />
          </div>

          <div className="control-group">
            <label className="control-label">Vista</label>
            <div className="tabs">
              <button 
                className={`tab-button ${activeTab === 'summary' ? 'active' : ''}`}
                onClick={() => setActiveTab('summary')}
              >
                Resumen
              </button>
              <button 
                className={`tab-button ${activeTab === 'progress' ? 'active' : ''}`}
                onClick={() => setActiveTab('progress')}
              >
                Progreso
              </button>
              <button 
                className={`tab-button ${activeTab === 'distribution' ? 'active' : ''}`}
                onClick={() => setActiveTab('distribution')}
              >
                Distribución
              </button>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="info-banner">
          <Icon name="info" className="info-icon" />
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando datos del reporte...</p>
        </div>
      ) : !classroomId ? (
        <div className="empty-state">
          <div className="empty-icon"><Icon name="chart" /></div>
          <h3>No hay aulas disponibles</h3>
          <p>Selecciona un aula para ver los reportes y análisis.</p>
        </div>
      ) : (
        <>
          {/* Tarjetas de Métricas Principales */}
          <div className="metrics-grid">
            <div className="metric-card primary">
              <div className="metric-icon"><Icon name="chart" /></div>
              <div className="metric-info">
                <div className="metric-value">
                  {data?.avg_score ? data.avg_score.toFixed(1) : '0.0'}
                </div>
                <div className="metric-label">Promedio General</div>
                <div className="metric-subtitle">Puntuación media</div>
              </div>
            </div>

            <div className="metric-card success">
              <div className="metric-icon"><Icon name="check" /></div>
              <div className="metric-info">
                <div className="metric-value">
                  {Math.round((data?.pct_completed ?? 0) * 100)}%
                </div>
                <div className="metric-label">Completado</div>
                <div className="metric-subtitle">Evaluaciones realizadas</div>
              </div>
            </div>

            <div className="metric-card warning">
              <div className="metric-icon"><Icon name="clock" /></div>
              <div className="metric-info">
                <div className="metric-value">
                  {data?.total_time || 0}
                </div>
                <div className="metric-label">Minutos</div>
                <div className="metric-subtitle">Tiempo total</div>
              </div>
            </div>

            <div className="metric-card info">
              <div className="metric-icon"><Icon name="users" /></div>
              <div className="metric-info">
                <div className="metric-value">
                  {data?.total_students || 0}
                </div>
                <div className="metric-label">Estudiantes</div>
                <div className="metric-subtitle">Total en el aula</div>
              </div>
            </div>
          </div>

          {/* Gráficos según pestaña activa */}
          <div className="charts-section">
            {activeTab === 'summary' && (
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Resumen de Rendimiento</h3>
                  <p>Comparación entre promedio y porcentaje de completado</p>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={summaryChartData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value) => [typeof value === 'number' ? value.toFixed(1) : value, 'Valor']}
                      />
                      <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === 'distribution' && (
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Distribución de Calificaciones</h3>
                  <p>Distribución de notas por rangos</p>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={distributionChartData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {distributionChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {activeTab === 'progress' && (
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Progreso Académico</h3>
                  <p>Tendencia del rendimiento a lo largo del tiempo</p>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={summaryChartData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ fill: '#10B981', strokeWidth: 2, r: 6 }}
                        activeDot={{ r: 8, fill: '#059669' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Información Adicional */}
          <div className="info-grid">
            <div className="info-card">
              <h4>📋 Detalles del Aula</h4>
              <div className="info-content">
                <div className="info-item">
                  <span className="info-label">Aula:</span>
                  <span className="info-value">{selectedClassroom?.name || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Período:</span>
                  <span className="info-value">{period}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Evaluaciones:</span>
                  <span className="info-value">{data?.total_assessments || 0}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Calificaciones:</span>
                  <span className="info-value">{data?.total_grades || 0}</span>
                </div>
              </div>
            </div>

            <div className="info-card">
              <h4>💡 Interpretación</h4>
              <div className="info-content">
                <p>
                  {data?.avg_score && data.avg_score >= 14 
                    ? 'Excelente rendimiento general del aula.' 
                    : data?.avg_score && data.avg_score >= 10
                    ? 'Rendimiento satisfactorio con oportunidades de mejora.'
                    : 'Se recomienda reforzar los contenidos y estrategias de enseñanza.'
                  }
                </p>
                <p>
                  {data?.pct_completed && data.pct_completed >= 0.8
                    ? 'Alto nivel de completitud en las evaluaciones.'
                    : 'Completitud moderada, considerar seguimiento individual.'
                  }
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
