import { Link, Route, Routes, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import SyncBar from './components/SyncBar'
import RequireRole from './components/RequireRole'
import Classrooms from './pages/Classrooms'
import Cursos from './pages/Cursos'
import Assessments from './pages/Assessments'
import Report from './pages/Report'
import Login from './pages/Login'
import Home from './pages/Home'
import Aulas from './pages/Aulas'
import AulaDetalle from './pages/AulaDetalle'
import Settings from './pages/Settings'
import AdminUsers from './pages/AdminUsers'

function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="container mx-auto p-4 flex-1">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/classrooms" element={<Classrooms />} />
          <Route path="/assessments" element={<RequireRole allowed={["TEACHER","ADMIN"]}><Assessments /></RequireRole>} />
          <Route path="/cursos" element={<RequireRole allowed={["STUDENT","TEACHER","ADMIN","TECH"]}><Cursos /></RequireRole>} />
          <Route path="/report" element={<RequireRole allowed={["TEACHER","ADMIN"]}><Report /></RequireRole>} />
          <Route path="/aulas" element={<RequireRole allowed={["TEACHER","ADMIN"]}><Aulas /></RequireRole>} />
          <Route path="/aulas/:id" element={<RequireRole allowed={["TEACHER","ADMIN"]}><AulaDetalle /></RequireRole>} />
          <Route path="/settings" element={<RequireRole allowed={["TECH"]}><Settings /></RequireRole>} />
          <Route path="/admin/users" element={<RequireRole allowed={["ADMIN"]}><AdminUsers /></RequireRole>} />
          <Route path="/" element={<Home />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <SyncBar />
    </div>
  )
}

export default App




