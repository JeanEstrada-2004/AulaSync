import { useEffect, useState } from "react";
import '@/styles/pages/assessments.css'
import Icon from '@/components/Icon'
import { listClassrooms } from "@data/repositories/classrooms";
import { listStudents } from "@data/repositories/students";
import { createAssessment, listAssessments } from "@data/repositories/assessments";
import { listGrades, upsertGrade } from "@data/repositories/grades";

export default function Assessments() {
  const [classrooms, setClassrooms] = useState<any[]>([]);
  const [classroomId, setClassroomId] = useState<string>("");
  const [assessments, setAssessments] = useState<any[]>([]);
  const [assessmentId, setAssessmentId] = useState<string>("");
  const [students, setStudents] = useState<any[]>([]);
  const [grades, setGrades] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingStates, setSavingStates] = useState<Record<string, boolean>>({});

  useEffect(() => { 
    (async () => {
      setIsLoading(true);
      const cs = await listClassrooms();
      setClassrooms(cs);
      if (cs && cs.length > 0) setClassroomId(cs[0].id);
      setIsLoading(false);
    })(); 
  }, []);

  useEffect(() => { 
    (async () => {
      if (!classroomId) return;
      setIsLoading(true);
      const [studentList, assessmentList] = await Promise.all([
        listStudents(classroomId),
        listAssessments(classroomId)
      ]);
      setStudents(studentList);
      setAssessments(assessmentList);
      setIsLoading(false);
    })(); 
  }, [classroomId]);

  async function createEvaluation() {
    const title = prompt("Título de la evaluación")?.trim();
    if (!title) return;
    
    const id = await createAssessment(classroomId, title, new Date().toISOString());
    const updatedAssessments = await listAssessments(classroomId);
    setAssessments(updatedAssessments);
    setAssessmentId(id);
  }

  async function saveScore(studentId: string) {
    if (!assessmentId) { 
      alert("Primero crea o selecciona una evaluación"); 
      return; 
    }
    
    const score = Number(grades[studentId] ?? 0);
    if (score < 0 || score > 20) {
      alert("La nota debe estar entre 0 y 20");
      return;
    }

    setSavingStates(prev => ({ ...prev, [studentId]: true }));
    
    try {
      await upsertGrade(assessmentId, studentId, score);
      // Opcional: refrescar datos de notas
      await listGrades(assessmentId);
    } catch (error) {
      alert("Error al guardar la nota");
    } finally {
      setSavingStates(prev => ({ ...prev, [studentId]: false }));
    }
  }

  function handleGradeChange(studentId: string, value: string) {
    const numValue = value === "" ? 0 : Number(value);
    setGrades(prev => ({ ...prev, [studentId]: numValue }));
  }

  const selectedAssessment = assessments.find(a => a.id === assessmentId);
  const hasStudents = students.length > 0;

  if (isLoading && classrooms.length === 0) {
    return (
      <div className="assessments-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando aulas...</p>
        </div>
      </div>
    );
  }

  if (!classrooms || classrooms.length === 0) {
    return (
      <div className="assessments-page">
        <div className="empty-state">
          <div className="empty-icon"><Icon name="classroom" /></div>
          <h3>No hay aulas disponibles</h3>
          <p>Ve a la sección de Aulas para configurar tu entorno o sincroniza los datos.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="assessments-page">
      <div className="page-header">
        <h1>Gestión de Evaluaciones</h1>
        <p>Crea evaluaciones y registra notas de estudiantes. Todo funciona sin conexión.</p>
      </div>

      <div className="controls-card">
        <div className="controls-grid">
          <div className="control-group">
            <label className="control-label">Aula</label>
            <select 
              className="control-select"
              value={classroomId} 
              onChange={e => setClassroomId(e.target.value)}
            >
              {classrooms.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="control-group">
            <label className="control-label">Evaluación</label>
            <div className="assessment-controls">
              <select 
                className="control-select"
                value={assessmentId} 
                onChange={e => setAssessmentId(e.target.value)}
              >
                <option value="">-- Selecciona evaluación --</option>
                {assessments.map(a => (
                  <option key={a.id} value={a.id}>{a.title}</option>
                ))}
              </select>
              <button 
                className="btn btn-primary btn-sm"
                onClick={createEvaluation}
              >
                <Icon name="plus" className="btn-icon" />
                Nueva
              </button>
            </div>
          </div>
        </div>

        {selectedAssessment && (
          <div className="assessment-info">
            <h3>{selectedAssessment.title}</h3>
            <p>Evaluación activa - Los cambios se guardan localmente</p>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando estudiantes...</p>
        </div>
      ) : !hasStudents ? (
        <div className="empty-state">
          <div className="empty-icon"><Icon name="user" /></div>
          <h3>No hay estudiantes en esta aula</h3>
          <p>Agrega estudiantes a esta aula para comenzar a evaluar.</p>
        </div>
      ) : !assessmentId ? (
        <div className="empty-state">
          <div className="empty-icon"><Icon name="book" /></div>
          <h3>Selecciona una evaluación</h3>
          <p>Selecciona una evaluación existente o crea una nueva para comenzar a calificar.</p>
        </div>
      ) : (
        <div className="grades-card">
          <div className="table-header">
            <h3>Registro de Calificaciones</h3>
            <p>Notas de 0 a 20 - Se guardan automáticamente</p>
          </div>
          
          <div className="table-container">
            <table className="grades-table">
              <thead>
                <tr>
                  <th>Estudiante</th>
                  <th className="grade-column">Nota</th>
                  <th className="actions-column">Estado</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student.id}>
                    <td className="student-cell">
                      <div className="student-info">
                                <span className="student-avatar"><Icon name="user" /></span>
                        <span className="student-name">{student.name}</span>
                      </div>
                    </td>
                    <td className="grade-cell">
                      <div className="grade-input-container">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          step="0.1"
                          className="grade-input"
                          value={grades[student.id] ?? ""}
                          onChange={e => handleGradeChange(student.id, e.target.value)}
                          placeholder="0-20"
                        />
                        <span className="grade-max">/20</span>
                      </div>
                    </td>
                    <td className="actions-cell">
                      <button 
                        className={`save-btn ${savingStates[student.id] ? 'saving' : ''}`}
                        onClick={() => saveScore(student.id)}
                        disabled={savingStates[student.id]}
                      >
                        {savingStates[student.id] ? (
                          <>
                            <span className="loading-spinner-small"></span>
                            Guardando...
                          </>
                        ) : (
                          <>
                            <Icon name="save" className="btn-icon" />
                            Guardar
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
