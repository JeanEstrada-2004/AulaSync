import '@/styles/pages/home.css'
import Icon from '@/components/Icon'

export default function Home() {
  return (
    <div className="page-home">
      <div className="home-hero">
        <div className="hero-content">
          <div className="logo-section">
            <div className="app-logo">
              <Icon name="graduation-cap" className="logo-icon" />
              <h1 className="logo-text">SumaqEdu</h1>
            </div>
            <p className="app-tagline">Gestión educativa sin límites</p>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <Icon name="wifi-off" className="feature-icon" />
              <h3>Trabaja Offline</h3>
              <p>Funciona sin conexión a internet en zonas rurales</p>
            </div>
            
            <div className="feature-card">
              <Icon name="refresh-cw" className="feature-icon" />
              <h3>Sincronización Inteligente</h3>
              <p>Actualiza datos automáticamente al recuperar conexión</p>
            </div>
            
            <div className="feature-card">
              <Icon name="bar-chart-2" className="feature-icon" />
              <h3>Reportes en Tiempo Real</h3>
              <p>Métricas y análisis disponibles inmediatamente</p>
            </div>
          </div>

          <div className="welcome-message">
            <h2>Bienvenido al Sistema de Gestión Educativa</h2>
            <p className="lead">
              Diseñado específicamente para docentes en zonas con conectividad limitada. 
              Gestiona aulas, estudiantes, evaluaciones y más, con o sin internet.
            </p>
          </div>

          <div className="cta-section">
            <div className="cta-buttons">
              <a className="btn btn-primary" href="/login">
                <Icon name="log-in" className="btn-icon" />
                Iniciar Sesión
              </a>
              <a className="btn btn-secondary" href="/register">
                <Icon name="user-plus" className="btn-icon" />
                Crear Cuenta
              </a>
            </div>
            <p className="offline-notice">
              <Icon name="cloud-off" className="notice-icon" />
              Disponible completamente offline después del primer acceso
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
