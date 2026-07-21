import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user, initializing } = useAuth()
  const location = useLocation()

  // While a real Supabase session is still being restored from storage
  // (only relevant when Supabase is configured — see AuthContext.jsx), hold
  // off on redirecting so a signed-in user isn't bounced to /login for one
  // frame on a hard refresh.
  if (initializing) {
    return null
  }
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}
