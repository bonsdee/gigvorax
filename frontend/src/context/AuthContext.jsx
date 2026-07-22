import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { USE_LIVE_API, api } from '../api/client'
import { supabase, USE_SUPABASE } from '../api/supabaseClient'
import { currentUserMock } from '../api/mockData'

const AuthContext = createContext(null)

function mapProfileRow(row, email) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? email ?? null,
    role: row.role,
    avatar: row.avatar_url ?? null,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (USE_SUPABASE) return null // real session is restored async below
    const saved = localStorage.getItem('gigvorax_user')
    return saved ? JSON.parse(saved) : null
  })
  // Only meaningful when USE_SUPABASE: true until the initial
  // supabase.auth.getSession() check resolves, so ProtectedRoute doesn't
  // bounce a signed-in user to /login just because the session hasn't been
  // read from storage yet on first paint.
  const [initializing, setInitializing] = useState(USE_SUPABASE)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const persist = (u, token) => {
    setUser(u)
    localStorage.setItem('gigvorax_user', JSON.stringify(u))
    if (token) localStorage.setItem('gigvorax_token', token)
  }

  // Fetch (or lazily create) the profiles row for a just-authenticated
  // Supabase session. The row is normally created automatically by the
  // handle_new_user trigger (see supabase/schema.sql) the instant someone
  // signs up, so this is mostly a straight read.
  const loadProfile = useCallback(async (authUser) => {
    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle()
    if (fetchError) throw fetchError
    if (data) return mapProfileRow(data, authUser.email)

    // Trigger hasn't caught up yet (rare race) — fall back to inserting it
    // ourselves from the auth user's metadata.
    const { data: inserted, error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: authUser.id,
        name: authUser.user_metadata?.name ?? authUser.email?.split('@')[0] ?? 'New user',
        email: authUser.email,
        role: authUser.user_metadata?.role ?? 'client',
      })
      .select()
      .single()
    if (insertError) throw insertError
    return mapProfileRow(inserted, authUser.email)
  }, [])

  // Restore the session on first load, and keep `user` in sync with
  // whatever Supabase reports afterwards (sign-in elsewhere, token refresh,
  // sign-out, etc).
  useEffect(() => {
    if (!USE_SUPABASE) return

    let cancelled = false

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (cancelled) return
      if (session?.user) {
        try {
          const profile = await loadProfile(session.user)
          if (!cancelled) setUser(profile)
        } catch {
          if (!cancelled) setUser(null)
        }
      }
      if (!cancelled) setInitializing(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (cancelled) return
      if (session?.user) {
        try {
          setUser(await loadProfile(session.user))
        } catch {
          setUser(null)
        }
      } else {
        setUser(null)
      }
    })

    return () => {
      cancelled = true
      subscription.subscription.unsubscribe()
    }
  }, [loadProfile])

  // login/signup are written against the planned backend contract
  // (POST /api/auth/login, /api/auth/signup) but fall back to a mock
  // user so the app is fully clickable without the Spring Boot server
  // running yet. Flip USE_LIVE_API in src/api/client.js once it's ready.
  // Superseded by Supabase Auth when USE_SUPABASE is true (see
  // src/api/supabaseClient.js) — that takes priority over both.
  const login = useCallback(async ({ email, password }) => {
    setLoading(true)
    setError(null)
    try {
      if (USE_SUPABASE) {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        const profile = await loadProfile(data.user)
        setUser(profile)
        return profile
      }
      if (USE_LIVE_API) {
        const { data } = await api.post('/auth/login', { email, password })
        persist(data.user, data.token)
        return data.user
      }
      const mocked = { ...currentUserMock, email }
      persist(mocked, 'mock-jwt-token')
      return mocked
    } catch (e) {
      setError(e?.message ?? e?.response?.data?.message ?? 'Login failed')
      throw e
    } finally {
      setLoading(false)
    }
  }, [loadProfile])

  // Returns { user, needsEmailConfirmation }. Under a Supabase project's
  // default settings, signUp() creates the account but doesn't return an
  // active session until the person clicks the confirmation link in their
  // email — Signup.jsx checks needsEmailConfirmation to show that message
  // instead of navigating straight to the dashboard.
  const signup = useCallback(async ({ name, email, password, role }) => {
    setLoading(true)
    setError(null)
    try {
      if (USE_SUPABASE) {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name, role } },
        })
        if (authError) throw authError
        if (!data.session) {
          return { user: null, needsEmailConfirmation: true }
        }
        const profile = await loadProfile(data.user)
        setUser(profile)
        return { user: profile, needsEmailConfirmation: false }
      }
      if (USE_LIVE_API) {
        const { data } = await api.post('/auth/signup', { name, email, password, role })
        persist(data.user, data.token)
        return { user: data.user, needsEmailConfirmation: false }
      }
      const mocked = { ...currentUserMock, name, email, role }
      persist(mocked, 'mock-jwt-token')
      return { user: mocked, needsEmailConfirmation: false }
    } catch (e) {
      setError(e?.message ?? e?.response?.data?.message ?? 'Signup failed')
      throw e
    } finally {
      setLoading(false)
    }
  }, [loadProfile])

  // Social login stubs — wire these to real OAuth2 redirect flows
  // (Spring Security OAuth2 client -> /oauth2/authorization/google|facebook)
  // once the backend is live. Superseded by supabase.auth.signInWithOAuth
  // once USE_SUPABASE is true (works today for Google/Facebook once you
  // enable those providers in the Supabase dashboard — see supabase/README.md).
  const loginWithProvider = useCallback(async (provider) => {
    if (USE_SUPABASE) {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/dashboard` },
      })
      if (authError) {
        setError(authError.message)
        throw authError
      }
      return // browser is being redirected; nothing more to do here
    }
    if (USE_LIVE_API) {
      window.location.href = `/api/oauth2/authorization/${provider}`
      return
    }
    const mocked = { ...currentUserMock, name: `${provider} User` }
    persist(mocked, 'mock-jwt-token')
    return mocked
  }, [])

  const logout = useCallback(() => {
    if (USE_SUPABASE) {
      supabase.auth.signOut()
      setUser(null)
      return
    }
    setUser(null)
    localStorage.removeItem('gigvorax_user')
    localStorage.removeItem('gigvorax_token')
  }, [])

  const switchRole = useCallback((role) => {
    setUser((prev) => {
      const next = { ...prev, role }
      if (USE_SUPABASE) {
        supabase.from('profiles').update({ role }).eq('id', prev.id)
      } else {
        localStorage.setItem('gigvorax_user', JSON.stringify(next))
      }
      return next
    })
  }, [])

  // Backs the Profile page (src/pages/Profile.jsx). Unlike switchRole above,
  // this awaits the real write first and lets errors propagate — a settings
  // form should show a real failure instead of optimistically claiming
  // success, the same lesson from the Gig Board fixes.
  const updateProfile = useCallback(
    async ({ name, avatar }) => {
      if (USE_SUPABASE) {
        const { error: updateError } = await supabase
          .from('profiles')
          .update({ name, avatar_url: avatar || null })
          .eq('id', user?.id)
        if (updateError) throw updateError
      }
      setUser((prev) => {
        const next = { ...prev, name, avatar: avatar || null }
        if (!USE_SUPABASE) localStorage.setItem('gigvorax_user', JSON.stringify(next))
        return next
      })
    },
    [user?.id]
  )

  return (
    <AuthContext.Provider
      value={{ user, loading, initializing, error, login, signup, loginWithProvider, logout, switchRole, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
