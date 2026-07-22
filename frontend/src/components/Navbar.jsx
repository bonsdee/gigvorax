import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X, Search, MessageCircle, LayoutDashboard, Rss, Bookmark, LogOut, Sun, Moon } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { OPEN_COMMAND_PALETTE_EVENT } from './CommandPalette'
import icon from '../assets/icon.png'
import '../css/Navbar.css'

const navLinkClass = ({ isActive }) => `navbar-link ${isActive ? 'navbar-link-active' : 'navbar-link-inactive'}`

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '')

export default function Navbar() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const openPalette = () => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <img src={icon} alt="" className="navbar-brand-icon" />
          <span className="navbar-brand-text">Gigvorax</span>
        </Link>

        <nav className="navbar-links">
          <NavLink to="/search" className={navLinkClass}>Find Talent</NavLink>
          <NavLink to="/gigs" className={navLinkClass}>Gig Board</NavLink>
          <NavLink to="/leaderboard" className={navLinkClass}>Leaderboard</NavLink>
          <NavLink to="/how-it-works" className={navLinkClass}>How It Works</NavLink>
        </nav>

        <div className="navbar-actions">
          <button onClick={openPalette} className="navbar-search-btn">
            <Search size={14} />
            Search
            <kbd className="navbar-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <button
            onClick={toggleTheme}
            className="navbar-icon-btn"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <>
              <Link to="/newsfeed" className="navbar-icon-btn" title="Newsfeed">
                <Rss size={20} />
              </Link>
              <Link to="/messages" className="navbar-icon-btn">
                <MessageCircle size={20} />
              </Link>
              <Link to="/dashboard" className="navbar-icon-btn">
                <LayoutDashboard size={20} />
              </Link>
              <Link to="/saved" className="navbar-icon-btn" title="Saved performers">
                <Bookmark size={20} />
              </Link>
              <div className="navbar-divider" />
              <Link to="/profile" title="Your profile">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="navbar-avatar" />
                ) : (
                  <span className="navbar-avatar-placeholder">{user.name?.charAt(0)?.toUpperCase() ?? '?'}</span>
                )}
              </Link>
              <button
                onClick={() => { logout(); navigate('/') }}
                className="navbar-icon-btn"
                title="Log out"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-login-link">Log in</Link>
              <Link to="/signup" className="navbar-signup-btn">
                Sign up
              </Link>
            </>
          )}
        </div>

        <div className="navbar-mobile-actions">
          <button onClick={openPalette} className="navbar-icon-btn" aria-label="Search">
            <Search size={20} />
          </button>
          <button onClick={toggleTheme} className="navbar-icon-btn" aria-label="Toggle color theme">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="navbar-menu-btn" onClick={() => setOpen((o) => !o)}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="navbar-mobile-panel">
          <div className="navbar-mobile-links">
            <NavLink to="/search" onClick={() => setOpen(false)} className={navLinkClass}>
              <span className="navbar-mobile-link-icon"><Search size={16} /> Find Talent</span>
            </NavLink>
            <NavLink to="/gigs" onClick={() => setOpen(false)} className={navLinkClass}>Gig Board</NavLink>
            <NavLink to="/leaderboard" onClick={() => setOpen(false)} className={navLinkClass}>Leaderboard</NavLink>
            <NavLink to="/how-it-works" onClick={() => setOpen(false)} className={navLinkClass}>How It Works</NavLink>
            <div className="navbar-mobile-divider" />
            {user ? (
              <>
                <Link to="/newsfeed" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Newsfeed</Link>
                <Link to="/dashboard" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Dashboard</Link>
                <Link to="/messages" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Messages</Link>
                <Link to="/saved" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Saved performers</Link>
                <Link to="/profile" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Your profile</Link>
                <button onClick={() => { logout(); setOpen(false); navigate('/') }} className="navbar-mobile-logout">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="navbar-mobile-menu-link">Log in</Link>
                <Link to="/signup" onClick={() => setOpen(false)} className="navbar-mobile-signup-btn">
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
