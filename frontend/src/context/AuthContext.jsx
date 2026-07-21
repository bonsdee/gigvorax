import { createContext, useContext, useState, useCallback } from 'react'
import { USE_LIVE_API, api } from '../api/client'
import { currentUserMock } from '../api/mockData'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gigvorax_user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const persist = (u, token) => {
    setUser(u)
    localStorage.setItem('gigvorax_user', JSON.stringify(u))
    if (token) localStorage.setItem('gigvorax_token', token)
  }

  // login/signup are written against the planned backend contract
  // (POST /api/auth/login, /api/auth/signup) but fall back to a mock
  // user so the app is fully clickable without the Spring Boot server
  // running yet. Flip USE_LIVE_API in src/api/client.js once it's ready.
  const login = useCallback(async ({ email, password }) => {
    setLoading(true)
    setError(null)
    try {
      if (USE_LIVE_API) {
        const { data } = await api.post('/auth/login', { email, password })
        persist(data.user, data.token)
        return data.user
      }
      const mocked = { ...currentUserMock, email }
      persist(mocked, 'mock-jwt-token')
      return mocked
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Login failed')
      throw e
    } finally {
      setLoading(false)
    }
  }, [])

  const signup = useCallback(async ({ name, email, password, role }) => {
    setLoading(true)
    setError(null)
    try {
      if (USE_LIVE_API) {
        const { data } = await api.post('/auth/signup', { name, email, password, role })
        persist(data.user, data.token)
        return data.user
      }
      const mocked = { ...currentUserMock, name, email, role }
      persist(mocked, 'mock-jwt-token')
      return mocked
    } catch (e) {
      setError(e?.response?.data?.message ?? 'Signup failed')
      throw e
    } finally {
      setLoading(false)
    }
  }, [])

  // Social login stubs — wire these to real OAuth2 redirect flows
  // (Spring Security OAuth2 client -> /oauth2/authorization/google|facebook)
  // once the backend is live.
  const loginWithProvider = useCallback(async (provider) => {
    if (USE_LIVE_API) {
      window.location.href = `/api/oauth2/authorization/${provider}`
      return
    }
    const mocked = { ...currentUserMock, name: `${provider} User` }
    persist(mocked, 'mock-jwt-token')
    return mocked
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem('gigvorax_user')
    localStorage.removeItem('gigvorax_token')
  }, [])

  const switchRole = useCallback((role) => {
    setUser((prev) => {
      const next = { ...prev, role }
      localStorage.setItem('gigvorax_user', JSON.stringify(next))
      return next
    })
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, error, login, signup, loginWithProvider, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
