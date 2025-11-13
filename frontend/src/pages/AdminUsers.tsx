import '@/styles/pages/admin-users.css'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { register as apiRegister, UserRole } from '@services/auth'
import Icon from '@/components/Icon'

const schema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
  email: z.string().email('Ingresa un email válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(['STUDENT','TEACHER','ADMIN','TECH'])
})

type FormData = z.infer<typeof schema>

export default function AdminUsers() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({ 
    resolver: zodResolver(schema), 
    defaultValues: { role: 'STUDENT' } 
  })

  const onSubmit = async (data: FormData) => {
    try {
      await apiRegister(data.name, data.email, data.password, data.role as UserRole)
      reset({ name: '', email: '', password: '', role: data.role })
      // Podríamos usar un toast en lugar de alert
      alert('Usuario creado exitosamente')
    } catch (error) {
      alert('Error al crear el usuario')
    }
  }

  const getRoleDisplayName = (role: string) => {
    const roles: { [key: string]: JSX.Element } = {
      'STUDENT': <>Estudiante</>,
      'TEACHER': <>Docente</>,
      'ADMIN': <>Administrador</>,
      'TECH': <>Técnico</>
    }
    return roles[role] || role
  }

  return (
    <div className="admin-users-page">
      <div className="page-header">
        <h1>Gestión de Usuarios</h1>
        <p>Crear y administrar usuarios del sistema</p>
      </div>

      <div className="form-container">
        <div className="form-card">
          <div className="form-header">
            <h2>Crear Nuevo Usuario</h2>
            <p>Complete la información para registrar un nuevo usuario</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="user-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="name" className="form-label">
                  Nombre Completo
                </label>
                <input
                  id="name"
                  type="text"
                  className={`form-input ${errors.name ? 'error' : ''}`}
                  placeholder="Ej: María González"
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
                  placeholder="Ej: usuario@ejemplo.com"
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
                  placeholder="Mínimo 6 caracteres"
                  {...register('password')}
                />
                {errors.password && (
                  <span className="error-message">{errors.password.message}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="role" className="form-label">
                  Rol de Usuario
                </label>
                <select
                  id="role"
                  className="form-select"
                  {...register('role')}
                >
                  <option value="STUDENT">
                    <Icon name="user-graduate" className="option-icon" />
                    Estudiante
                  </option>
                  <option value="TEACHER">
                    <Icon name="chalkboard-teacher" className="option-icon" />
                    Docente
                  </option>
                  <option value="ADMIN">
                    <Icon name="user-tie" className="option-icon" />
                    Administrador
                  </option>
                  <option value="TECH">
                    <Icon name="laptop-code" className="option-icon" />
                    Técnico
                  </option>
                </select>
                <div className="role-description">
                  {getRoleDescription(register('role').value || 'STUDENT')}
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => reset()}
                disabled={isSubmitting}
              >
                Limpiar
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="loading-spinner"></span>
                    Creando...
                  </>
                ) : (
                  <>
                    <Icon name="plus" className="btn-icon" />
                    Crear Usuario
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// Función helper para descripciones de roles
function getRoleDescription(role: string): string {
  const descriptions: { [key: string]: string } = {
    'STUDENT': 'Acceso limitado a visualización de sus cursos y calificaciones',
    'TEACHER': 'Gestión completa de aulas, estudiantes, evaluaciones y reportes',
    'ADMIN': 'Acceso total al sistema, administración de usuarios y configuración',
    'TECH': 'Acceso técnico para diagnóstico y mantenimiento del sistema'
  }
  return descriptions[role] || 'Sin descripción disponible'
}