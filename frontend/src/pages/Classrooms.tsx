import '@/styles/pages/classrooms.css'
import { useEffect, useState } from "react";
import { listClassrooms, createClassroom } from "@data/repositories/classrooms";
import Icon from '@/components/Icon'

export default function Classrooms() {
  const [items, setItems] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);

  async function load() {
    setIsLoading(true);
    try {
      const classrooms = await listClassrooms();
      setItems(classrooms);
    } catch (error) {
      console.error('Error loading classrooms:', error);
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }

  async function add() {
    if (!name.trim()) return;
    
    setIsCreating(true);
    try {
      await createClassroom(name.trim());
      setName("");
      await load();
    } catch (error) {
      console.error('Error creating classroom:', error);
      alert('Error al crear el aula');
    } finally {
      setIsCreating(false);
    }
  }

  useEffect(() => { 
    load(); 
  }, []);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      add();
    }
  };

  return (
    <div className="classrooms-page">
      <div className="page-header">
        <h1>Gestión de Aulas</h1>
        <p>Crear y administrar aulas educativas. Los cambios se guardan localmente y se sincronizan después.</p>
      </div>

      <div className="creation-card">
        <div className="card-header">
          <h2>Crear Nueva Aula</h2>
          <p>Las aulas se crean localmente y se sincronizan cuando hay conexión</p>
        </div>
        
        <div className="creation-form">
          <div className="form-group">
            <label htmlFor="classroom-name" className="form-label">
              Nombre del Aula
            </label>
            <input
              id="classroom-name"
              type="text"
              className="form-input"
              placeholder="Ej: 5A Primaria, 3B Secundaria, Matemáticas Avanzadas..."
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isCreating}
            />
            <p className="form-hint">
              El nombre debe ser descriptivo para identificar fácilmente el aula
            </p>
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={add}
            disabled={!name.trim() || isCreating}
          >
            {isCreating ? (
              <>
                <span className="loading-spinner-small"></span>
                Creando...
              </>
            ) : (
              <>
                <Icon name="plus" className="btn-icon" />
                Crear Aula (Offline)
              </>
            )}
          </button>
        </div>
      </div>

      <div className="classrooms-section">
        <div className="section-header">
          <h2>Mis Aulas</h2>
          <span className="classroom-count">
            {items.length} {items.length === 1 ? 'aula' : 'aulas'}
          </span>
        </div>

        {isLoading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Cargando aulas...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <Icon name="school" className="empty-icon" />
            <h3>No hay aulas creadas</h3>
            <p>Comienza creando tu primera aula usando el formulario superior.</p>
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
                
                <div className="classroom-meta">
                  <div className="meta-item">
                    <span className="meta-label">Creado</span>
                    <span className="meta-value">
                      {classroom.created_at ? 
                        new Date(classroom.created_at).toLocaleDateString() : 
                        'Fecha no disponible'
                      }
                    </span>
                  </div>
                  <div className="meta-item">
                    <span className="meta-label">Estado</span>
                    <span className={`status-badge ${classroom.synced ? 'synced' : 'pending'}`}>
                      {classroom.synced ? (
                        <>
                          <Icon name="check" className="status-icon" />
                          Sincronizado
                        </>
                      ) : (
                        <>
                          <Icon name="sync" className="status-icon" />
                          Pendiente
                        </>
                      )}
                    </span>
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
                  <button className="btn btn-secondary btn-sm">
                    <Icon name="chart-bar" className="btn-icon" />
                    Estadísticas
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="info-card">
        <div className="info-header">
          <Icon name="lightbulb" className="info-icon" />
          <h3>Información Importante</h3>
        </div>
        <div className="info-content">
          <div className="info-item">
            <strong>Modo Offline:</strong> Las aulas se crean localmente y se sincronizan automáticamente cuando hay conexión a internet.
          </div>
          <div className="info-item">
            <strong>Sincronización:</strong> Usa la barra de sincronización inferior para forzar el envío de cambios pendientes.
          </div>
          <div className="info-item">
            <strong>Gestión:</strong> Haz clic en "Ver Detalles" para gestionar estudiantes, evaluaciones y más de cada aula.
          </div>
        </div>
      </div>
    </div>
  );
}