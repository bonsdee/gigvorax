import { useEffect, useMemo, useState } from 'react'
import { Plus, Search as SearchIcon, Flame } from 'lucide-react'
import { gigPostings as seedPostings, categories } from '../api/mockData'
import { daysUntil } from '../utils/date'
import GigCard from '../components/GigCard'
import PostGigModal from '../components/PostGigModal'
import ApplyGigModal from '../components/ApplyGigModal'
import '../css/GigBoard.css'

const POSTINGS_KEY = 'gigvorax_gig_postings'
const APPLIED_KEY = 'gigvorax_applied_gigs'

function loadPostings() {
  try {
    const saved = localStorage.getItem(POSTINGS_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to seed data
  }
  return seedPostings
}

function loadApplied() {
  try {
    const saved = localStorage.getItem(APPLIED_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to empty
  }
  return []
}

const locations = [...new Set(seedPostings.map((g) => g.location))].sort()

export default function GigBoard() {
  const [postings, setPostings] = useState(loadPostings)
  const [appliedIds, setAppliedIds] = useState(loadApplied)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [when, setWhen] = useState('all') // all | today | week
  const [sort, setSort] = useState('soonest')
  const [showPostModal, setShowPostModal] = useState(false)
  const [applyTarget, setApplyTarget] = useState(null)

  useEffect(() => {
    localStorage.setItem(POSTINGS_KEY, JSON.stringify(postings))
  }, [postings])

  useEffect(() => {
    localStorage.setItem(APPLIED_KEY, JSON.stringify(appliedIds))
  }, [appliedIds])

  const visible = useMemo(() => {
    let list = postings.filter((g) => daysUntil(g.date) >= 0) // hide past postings
    list = list.filter((g) => {
      const q = query.trim().toLowerCase()
      const matchesQuery = q
        ? g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) || g.location.toLowerCase().includes(q)
        : true
      const matchesCategory = category ? g.category === category : true
      const matchesLocation = location ? g.location === location : true
      const matchesWhen =
        when === 'today' ? daysUntil(g.date) === 0 : when === 'week' ? daysUntil(g.date) <= 7 : true
      return matchesQuery && matchesCategory && matchesLocation && matchesWhen
    })
    if (sort === 'soonest') list = [...list].sort((a, b) => daysUntil(a.date) - daysUntil(b.date))
    if (sort === 'newest') list = [...list].sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt))
    if (sort === 'budget') list = [...list].sort((a, b) => b.budgetTo - a.budgetTo)
    return list
  }, [postings, query, category, location, when, sort])

  const todayCount = useMemo(() => postings.filter((g) => daysUntil(g.date) === 0).length, [postings])

  const handleCreate = (form) => {
    const posting = {
      ...form,
      id: `g-local-${Date.now()}`,
      applicantCount: 0,
      postedAt: new Date().toISOString(),
      mine: true,
    }
    setPostings((prev) => [posting, ...prev])
    setShowPostModal(false)
  }

  const handleApply = (gigId) => {
    setPostings((prev) => prev.map((g) => (g.id === gigId ? { ...g, applicantCount: (g.applicantCount ?? 0) + 1 } : g)))
    setAppliedIds((prev) => (prev.includes(gigId) ? prev : [...prev, gigId]))
  }

  return (
    <div className="gig-board-container">
      <div className="gig-board-header">
        <div>
          <h1 className="gig-board-title">Gig Board</h1>
          <p className="gig-board-subtitle">
            Event hosts post openings for a specific date — browse and apply as a performer.
          </p>
        </div>
        <button
          onClick={() => setShowPostModal(true)}
          className="gig-board-post-btn"
        >
          <Plus size={16} /> Post a gig
        </button>
      </div>

      {todayCount > 0 && (
        <p className="gig-board-today-alert">
          <Flame size={14} /> {todayCount} host{todayCount !== 1 && 's'} looking for someone today
        </p>
      )}

      <div className="gig-board-filters">
        <div className="gig-board-search-box">
          <SearchIcon size={16} className="gig-board-search-icon" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gigs by title, area, or vibe..."
            className="gig-board-search-input"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="gig-board-select"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="gig-board-select"
        >
          <option value="">All areas</option>
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          value={when}
          onChange={(e) => setWhen(e.target.value)}
          className="gig-board-select"
        >
          <option value="all">Any date</option>
          <option value="today">Today only</option>
          <option value="week">This week</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="gig-board-select"
        >
          <option value="soonest">Soonest date</option>
          <option value="newest">Newest posted</option>
          <option value="budget">Highest budget</option>
        </select>
      </div>

      <p className="gig-board-count">{visible.length} open gig{visible.length !== 1 && 's'}</p>
      <div className="gig-board-list">
        {visible.map((g) => (
          <GigCard key={g.id} gig={g} applied={appliedIds.includes(g.id)} onApply={setApplyTarget} />
        ))}
      </div>
      {visible.length === 0 && (
        <div className="gig-board-empty">
          No open gigs match your filters. Try widening your search, or be the first to post one.
        </div>
      )}

      {showPostModal && <PostGigModal onClose={() => setShowPostModal(false)} onSubmit={handleCreate} />}
      {applyTarget && (
        <ApplyGigModal
          gig={applyTarget}
          onClose={() => setApplyTarget(null)}
          onSubmit={(gigId) => { handleApply(gigId); }}
        />
      )}
    </div>
  )
}
