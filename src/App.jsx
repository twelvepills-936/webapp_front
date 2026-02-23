import { Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import CreateRequestPage from './pages/CreateRequestPage'
import DispatcherPage from './pages/DispatcherPage'
import MasterPage from './pages/MasterPage'
import { ROLE } from './api/types'

function Layout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const isLogin = location.pathname === '/login'

  if (!user || isLogin) return children

  return (
    <>
      <nav className="nav">
        {user.role === ROLE.CLIENT && (
          <>
            <NavLink to="/create" className={({ isActive }) => (isActive ? 'active' : '')}>
              Создать заявку
            </NavLink>
          </>
        )}
        {user.role === ROLE.DISPATCHER && (
          <NavLink to="/dispatcher" className={({ isActive }) => (isActive ? 'active' : '')}>
            Панель диспетчера
          </NavLink>
        )}
        {user.role === ROLE.MASTER && (
          <NavLink to="/master" className={({ isActive }) => (isActive ? 'active' : '')}>
            Панель мастера
          </NavLink>
        )}
        <button type="button" className="logout-btn" onClick={logout}>
          Выйти
        </button>
      </nav>
      {children}
    </>
  )
}

function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="app"><p>Загрузка…</p></div>
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === ROLE.DISPATCHER) return <Navigate to="/dispatcher" replace />
    if (user.role === ROLE.MASTER) return <Navigate to="/master" replace />
    return <Navigate to="/create" replace />
  }
  return children
}

function AppRoutes() {
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/create"
          element={
            <ProtectedRoute allowedRoles={[ROLE.CLIENT]}>
              <CreateRequestPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dispatcher"
          element={
            <ProtectedRoute allowedRoles={[ROLE.DISPATCHER]}>
              <DispatcherPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/master"
          element={
            <ProtectedRoute allowedRoles={[ROLE.MASTER]}>
              <MasterPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
