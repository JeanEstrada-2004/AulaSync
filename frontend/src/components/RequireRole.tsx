import { ReactNode, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { db } from '@data/db'

export default function RequireRole({ allowed, children }: { allowed: string[]; children: ReactNode }) {
  const [role, setRole] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => { (async () => { try { setRole((await db.settings.get('singleton'))?.role || ''); } finally { setLoading(false) } })() }, [])
  if (loading) return null
  if (allowed.includes(role || '')) return <>{children}</>
  return <Navigate to="/login" replace />
}
