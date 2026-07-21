import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AuthLayout from '../components/AuthLayout'
import SocialButtons from '../components/SocialButtons'
import '../css/Login.css'

export default function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await login(form)
      navigate(location.state?.from?.pathname ?? '/dashboard')
    } catch {
      setError('Could not log in. Please check your credentials.')
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to manage bookings, messages, and your profile.">
      <SocialButtons />
      <div className="login-divider">
        <div className="login-divider-line" /> or continue with email <div className="login-divider-line" />
      </div>
      <form onSubmit={handleSubmit} className="login-form">
        <div>
          <label className="login-label">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="login-input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="login-label">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="login-input"
            placeholder="••••••••"
          />
        </div>
        {error && <p className="login-error">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="login-submit-btn"
        >
          {loading ? 'Logging in…' : 'Log in'}
        </button>
      </form>
      <p className="login-footer-text">
        New to Gigvorax? <Link to="/signup" className="login-footer-link">Create an account</Link>
      </p>
    </AuthLayout>
  )
}
