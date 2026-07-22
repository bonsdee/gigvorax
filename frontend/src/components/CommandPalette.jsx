import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search, Home, LayoutDashboard, MessageCircle, Star, Info, LogOut, LogIn, UserPlus, Sun, Moon, Music4, Newspaper, Rss, UserCircle, Bookmark,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { getPerformers } from '../api/queries'
import '../css/CommandPalette.css'

// Dispatched by the "Search" pill in Navbar so it can open this palette
// without needing shared state/context — this component owns its own
// open/closed state and just listens for the event (and for Cmd/Ctrl+K).
export const OPEN_COMMAND_PALETTE_EVENT = 'gigvorax:open-command-palette'

export default function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [performers, setPerformers] = useState([])

  useEffect(() => {
    let cancelled = false
    getPerformers().then((data) => {
      if (!cancelled) setPerformers(data)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase()
      if ((e.metaKey || e.ctrlKey) && key === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      } else if (key === 'escape') {
        setOpen(false)
      }
    }
    const handleOpenEvent = () => setOpen(true)
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpenEvent)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIndex(0)
      const t = setTimeout(() => inputRef.current?.focus(), 10)
      return () => clearTimeout(t)
    }
  }, [open])

  const actions = useMemo(() => {
    const list = [
      { id: 'home', label: 'Home', subtitle: 'Landing page', icon: Home, run: () => navigate('/') },
      { id: 'search', label: 'Find Talent', subtitle: 'Search performers', icon: Search, run: () => navigate('/search') },
      { id: 'gigs', label: 'Gig Board', subtitle: 'Browse & apply to open gigs', icon: Newspaper, run: () => navigate('/gigs') },
      { id: 'leaderboard', label: 'Leaderboard', subtitle: 'Top rated & trending', icon: Star, run: () => navigate('/leaderboard') },
      { id: 'how', label: 'How It Works', subtitle: 'Booking process', icon: Info, run: () => navigate('/how-it-works') },
    ]
    if (user) {
      list.push(
        { id: 'newsfeed', label: 'Newsfeed', subtitle: 'Posts from performers you follow', icon: Rss, run: () => navigate('/newsfeed') },
        { id: 'dashboard', label: 'Dashboard', subtitle: 'Your bookings', icon: LayoutDashboard, run: () => navigate('/dashboard') },
        { id: 'messages', label: 'Messages', subtitle: 'Conversations', icon: MessageCircle, run: () => navigate('/messages') },
        { id: 'saved', label: 'Saved performers', subtitle: 'Performers you\'ve bookmarked', icon: Bookmark, run: () => navigate('/saved') },
        { id: 'profile', label: 'Your profile', subtitle: 'Edit name & avatar', icon: UserCircle, run: () => navigate('/profile') },
        { id: 'logout', label: 'Log out', subtitle: user.email, icon: LogOut, run: () => { logout(); navigate('/') } },
      )
    } else {
      list.push(
        { id: 'login', label: 'Log in', subtitle: 'Existing account', icon: LogIn, run: () => navigate('/login') },
        { id: 'signup', label: 'Sign up', subtitle: 'Client or performer', icon: UserPlus, run: () => navigate('/signup') },
      )
    }
    list.push({
      id: 'theme',
      label: theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
      subtitle: 'Toggle appearance',
      icon: theme === 'dark' ? Sun : Moon,
      run: toggleTheme,
    })
    return list
  }, [user, theme, navigate, logout, toggleTheme])

  const performerItems = useMemo(
    () =>
      performers.map((p) => ({
        id: `performer-${p.id}`,
        label: p.name,
        subtitle: `${p.category} · ${p.location}`,
        icon: Music4,
        run: () => navigate(`/performers/${p.id}`),
      })),
    [performers, navigate]
  )

  const q = query.trim().toLowerCase()
  const matches = (label, subtitle) => !q || label.toLowerCase().includes(q) || subtitle?.toLowerCase().includes(q)

  const filteredActions = actions.filter((a) => matches(a.label, a.subtitle))
  const filteredPerformers = performerItems.filter((p) => matches(p.label, p.subtitle))
  const shownPerformers = q ? filteredPerformers : filteredPerformers.slice(0, 4)

  const results = [...filteredActions, ...shownPerformers]
  const safeActiveIndex = Math.min(activeIndex, Math.max(results.length - 1, 0))

  const runAndClose = (item) => {
    item.run()
    setOpen(false)
  }

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = results[safeActiveIndex]
      if (item) runAndClose(item)
    }
  }

  if (!open) return null

  return (
    <div
      className="command-palette-overlay"
      onClick={() => setOpen(false)}
    >
      <div
        className="command-palette-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="command-palette-search-row">
          <Search size={18} className="command-palette-search-icon" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActiveIndex(0) }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search performers, pages, actions..."
            className="command-palette-input"
          />
          <kbd className="command-palette-kbd">Esc</kbd>
        </div>

        <div className="command-palette-results">
          {results.length === 0 && (
            <p className="command-palette-empty">No matches. Try a different search.</p>
          )}
          {results.map((item, i) => (
            <button
              key={item.id}
              onMouseEnter={() => setActiveIndex(i)}
              onClick={() => runAndClose(item)}
              className={`command-palette-item ${
                i === safeActiveIndex ? 'command-palette-item-active' : 'command-palette-item-inactive'
              }`}
            >
              <span className="command-palette-item-icon">
                <item.icon size={15} />
              </span>
              <span className="command-palette-item-text">
                <span className="command-palette-item-label">{item.label}</span>
                {item.subtitle && <span className="command-palette-item-subtitle">{item.subtitle}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
