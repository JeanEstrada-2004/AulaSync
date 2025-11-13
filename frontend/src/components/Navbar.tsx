import { Link, useLocation } from 'react-router-dom'
import { useOutboxCount } from './useOutboxCount'
import '@/styles/components/navbar.css'
import { useEffect, useState } from 'react'
import { db } from '@data/db'

export default function Navbar() {
  const { pathname } = useLocation()
  const { count } = useOutboxCount()
  const [role, setRole] = useState<string>('')
  useEffect(() => { (async () => { setRole((await db.settings.get('singleton'))?.role || '') })() }, [])
  const link = (to: string, label: string) => (
    <Link className={`px-3 py-2 rounded ${pathname===to?'bg-sky-600 text-white':'hover:bg-sky-100'}`} to={to}>{label}</Link>
  )
  return (
    <nav className="navbar bg-white border-b">
      <div className="container mx-auto p-3 flex items-center gap-3">
        <span className="font-bold">SumaqEdu</span>
        <div className="relative">
          {(role==='TEACHER' || role==='ADMIN') && link('/aulas','Aulas')}
          {count>0 && (
            <span style={{position:'absolute', top:0, right:-8}} className="text-xs bg-red-600 text-white rounded-full px-1">
              {count>99?'99+':count}
            </span>
          )}
        </div>
        {(role==='TEACHER' || role==='ADMIN') && link('/assessments','Evaluaciones')}
        {(role==='TEACHER' || role==='ADMIN' || role==='TECH' || role==='STUDENT') && link('/cursos','Cursos')}
        {(role==='TEACHER' || role==='ADMIN') && link('/report','Reporte')}\n        {role==='TECH' && link('/settings','Settings')}\n        {role==='ADMIN' && link('/admin/users','Admin')}
        <div className="ml-auto">
          {link('/login','Login')}
        </div>
      </div>
    </nav>
  )
}

