import { Link } from 'react-router-dom'
import icon from '../assets/icon.png'
import '../css/AuthLayout.css'

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-layout-wrapper">
      <div className="auth-layout-glow" />
      <div className="auth-layout-card">
        <Link to="/" className="auth-layout-brand">
          <img src={icon} alt="" className="auth-layout-brand-icon" />
          <span className="auth-layout-brand-text">Gigvorax</span>
        </Link>
        <h1 className="auth-layout-title">{title}</h1>
        {subtitle && <p className="auth-layout-subtitle">{subtitle}</p>}
        <div className="auth-layout-content">{children}</div>
      </div>
    </div>
  )
}
