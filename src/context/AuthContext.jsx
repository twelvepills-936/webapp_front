import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { ROLE } from '../api/types'
import { authApi } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const login = useCallback(async (loginValue, password) => {
    const data = await authApi.login(loginValue, password)
    localStorage.setItem('token', data.token)
    setUser(data.user)
    return data.user
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch (_) {}
    localStorage.removeItem('token')
    setUser(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setLoading(false)
      return
    }
    let cancelled = false
    authApi
      .me()
      .then((u) => {
        if (!cancelled) setUser(u ?? null)
      })
      .catch(() => {
        if (!cancelled) setUser(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const value = {
    user,
    loading,
    login,
    logout,
    isClient: user?.role === ROLE.CLIENT,
    isDispatcher: user?.role === ROLE.DISPATCHER,
    isMaster: user?.role === ROLE.MASTER,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
