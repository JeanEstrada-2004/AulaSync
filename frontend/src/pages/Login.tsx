import '@/styles/pages/login.css'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { login } from "@services/auth";
import Icon from "@/components/Icon";
import { useNavigate } from 'react-router-dom'
import { db } from "@data/db";
import { useState } from 'react';

const schema = z.object({
  email: z.string().email('Ingresa un email válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(['STUDENT','TEACHER','ADMIN','TECH'])
})

type FormData = z.infer<typeof schema>

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ 
    resolver: zodResolver(schema), 
    defaultValues: { role: 'TEACHER' } 
  })
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState<string>('')

  const onSubmit = async (data: FormData) => {
    setLoginError('')
    try {
      const res = await login(data.email, data.password, data.role)
      const s = await db.settings.get('singleton')
      
      // Guardamos el SYNC_TOKEN que envía el backend y teacherId si aplica
      await db.settings.put({
        id: 'singleton',
        apiUrl: s?.apiUrl || import.meta.env.VITE_API_URL,
        syncToken: res.sync_token || s?.syncToken,
        role: (res.role || data.role) as any,
        teacherId: res.teacher_id || s?.teacherId,
      } as any)
      
      const role = (res.role || data.role)
      // Redirección según rol
      if (role === 'TEACHER' || role === 'ADMIN') navigate('/aulas')
      else if (role === 'TECH') navigate('/cursos')
      else navigate('/cursos')
    } catch (error: any) {
      setLoginError(error.message || 'Error al iniciar sesión. Verifica tus credenciales.')
    }
  }

  const getRoleDescription = (role: string) => {
    const descriptions: { [key: string]: string } = {
      'STUDENT': 'Acceso a visualización de cursos y calificaciones',
      'TEACHER': 'Gestión completa de aulas y estudiantes',
      'ADMIN': 'Administración total del sistema',
      'TECH': 'Acceso técnico y de mantenimiento'
    }
    return descriptions[role] || ''
  }

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="app-logo">
              <Icon name="home" className="logo-icon" />
              <h1 className="logo-text">SumaqEdu</h1>
            </div>
            <p className="app-tagline">Inicia sesión en tu cuenta</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
            {loginError && (
              <div className="error-banner">
                <Icon name="warning" className="error-icon" />
                {loginError}
              </div>
            )}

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
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">
                Tipo de Usuario
              </label>
              <select
                id="role"
                className="form-select"
                {...register('role')}
              >
                <option value="STUDENT">👨‍🎓 Estudiante</option>
                <option value="TEACHER">👩‍🏫 Docente</option>
                <option value="ADMIN">👨‍💼 Administrador</option>
                <option value="TECH">👨‍💻 Técnico</option>
              </select>
              <div className="role-description">
                {getRoleDescription(register('role').value || 'TEACHER')}
              </div>
            </div>

            <button 
              type="submit" 
              className="login-button"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading-spinner"></span>
                  Iniciando sesión...
                </>
              ) : (
                <>
                  <Icon name="lock" className="button-icon" />
                  Iniciar Sesión
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <div className="feature-list">
              <div className="feature-item">
                <Icon name="info" className="feature-icon" />
                <span>Funciona sin conexión</span>
              </div>
              <div className="feature-item">
                <Icon name="sync" className="feature-icon" />
                <span>Sincronización automática</span>
              </div>
              <div className="feature-item">
                <Icon name="lock" className="feature-icon" />
                <span>Datos seguros</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
