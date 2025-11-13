import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { register as apiRegister } from '@services/auth'
import { db } from '@data/db'
import { useState } from 'react'
import Icon from '@/components/Icon'
import { useNavigate } from 'react-router-dom'
import '@/styles/pages/register.css'

const schema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Ingresa un email válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(['STUDENT','TEACHER','DIRECTOR','TECH'])
})

type FormData = z.infer<typeof schema>

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ 
    resolver: zodResolver(schema), 
    defaultValues: { role: 'TEACHER' } 
  })
  const navigate = useNavigate()
  const [registerError, setRegisterError] = useState<string>('')

  const onSubmit = async (data: FormData) => {
    setRegisterError('')
    try {
      const res = await apiRegister(data.name, data.email, data.password, data.role)
      const s = await db.settings.get('singleton')
      await db.settings.put({ 
        id: 'singleton', 
        apiUrl: s?.apiUrl || import.meta.env.VITE_API_URL, 
        syncToken: res.sync_token || s?.syncToken, 
        teacherId: res.teacher_id || s?.teacherId 
      } as any)
      
      // Redirigir al dashboard según el rol
      if (data.role === 'TEACHER' || data.role === 'DIRECTOR') navigate('/aulas')
      else if (data.role === 'TECH') navigate('/cursos')
      else navigate('/cursos')
    } catch (error: any) {
      setRegisterError(error.message || 'Error al crear la cuenta. Intenta nuevamente.')
    }
  }

  const getRoleDescription = (role: string) => {
    const descriptions: { [key: string]: string } = {
      'STUDENT': 'Acceso a visualización de cursos y calificaciones personales',
      'TEACHER': 'Gestión completa de aulas, estudiantes y evaluaciones',
      'DIRECTOR': 'Acceso administrativo y supervisión de múltiples aulas',
      'TECH': 'Acceso técnico para mantenimiento y configuración del sistema'
    }
    return descriptions[role] || ''
  }

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          <div className="register-header">
            <div className="app-logo">
              <Icon name="home" className="logo-icon" />
              <h1 className="logo-text">SumaqEdu</h1>
            </div>
            <p className="app-tagline">Crear nueva cuenta</p>
          </div>

          <form className="register-form" onSubmit={handleSubmit(onSubmit)}>
            {registerError && (
              <div className="error-banner">
                <Icon name="warning" className="error-icon" />
                {registerError}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="name" className="form-label">
                Nombre Completo
              </label>
              <input
                id="name"
                type="text"
                className={`form-input ${errors.name ? 'error' : ''}`}
                placeholder="Tu nombre completo"
                {...register('name')}
              />
              {errors.name && (
                <span className="error-message">{errors.name.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Correo Electrónico
              </label>
              <input
                id="email"
                type="email"
                className={`form-input ${errors.email ? 'error' : ''}`}
                placeholder="tu@email.com"
                {...register('email')}
              />
              {errors.email && (
                <span className="error-message">{errors.email.message}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Contraseña
              </label>
              <input
                id="password"
                type="password"
                className={`form-input ${errors.password ? 'error' : ''}`}
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && (
                <span className="error-message">{errors.password.message}</span>
              )}
              <div className="password-hint">
                La contraseña debe tener al menos 6 caracteres
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">
                Tipo de Cuenta
              </label>
              <select
                id="role"
                className="form-select"
                {...register('role')}
              >
                <option value="STUDENT">👨‍🎓 Estudiante</option>
                <option value="TEACHER">👩‍🏫 Docente</option>
                <option value="DIRECTOR">👨‍💼 Director</option>
                <option value="TECH">👨‍💻 Técnico</option>
              </select>
              <div className="role-description">
                {getRoleDescription(register('role').value || 'TEACHER')}
              </div>
            </div>

            <button 
              type="submit" 
              className="register-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner"></span>
                  Creando cuenta...
                </>
              ) : (
                <>
                  <Icon name="save" className="button-icon" />
                  Crear Cuenta
                </>
              )}
            </button>
          </form>

          <div className="register-footer">
            <p className="login-link">
              ¿Ya tienes una cuenta? <a href="/login" className="link">Iniciar Sesión</a>
            </p>
            
            <div className="feature-list">
              <div className="feature-item">
                <Icon name="check" className="feature-icon" />
                <span>Comienza en segundos</span>
              </div>
              <div className="feature-item">
                <Icon name="save" className="feature-icon" />
                <span>Datos guardados localmente</span>
              </div>
              <div className="feature-item">
                <Icon name="sync" className="feature-icon" />
                <span>Sincronización automática</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
