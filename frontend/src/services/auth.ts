// src/services/auth.ts
export type UserRole = 'STUDENT' | 'TEACHER' | 'ADMIN' | 'TECH'

export async function login(email: string, password: string, role: UserRole = 'TEACHER') {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, role }),
  })
  if (!res.ok) throw new Error('Credenciales invalidas')
  const data = await res.json()
  localStorage.setItem('token', data.token)
  return data
}

export async function register(name: string, email: string, password: string, role: UserRole) {
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, role }),
  })
  if (!res.ok) throw new Error('Registro invalido')
  const data = await res.json()
  localStorage.setItem('token', data.token)
  return data
}

export function getToken() {
  return localStorage.getItem('token')
}

export function logout() {
  localStorage.removeItem('token')
}


