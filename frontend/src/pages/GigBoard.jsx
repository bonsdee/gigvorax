import { useEffect, useMemo, useState } from 'react'
import { Plus, Search as SearchIcon, Flame } from 'lucide-react'
import { categories } from '../api/mockData'
import {
  getGigPostings,
  getAppliedGigIds,
  createGigPosting,
  updateGigPosting,
  deleteGigPosting,
  applyToGig,
} from '../api/queries'
import { USE_SUPABASE } from '../api/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { daysUntil } from '../utils/date'
import GigCard from '../components/GigCard'
import PostGigModal from '../components/PostGigModal'
import ApplyGigModal from '../components/ApplyGigModal'
import '../css/GigBoard.css'

const POSTINGS_KEY = 'gigvorax_gig_postings'
const APPLIED_KEY = 'gigvorax_applied_gigs'

// Only used in mock mode — once a real Supabase project is connected,
// postings and applications are read/written straight to the gig_postings /
// gig_applications tables instead, so there's nothing to seed or persist
// locally.
function loadPostings(seed) {
  try {
    const saved = localStorage.getItem(POSTINGS_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // fall through to seed data
  }
  return seed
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

export default function GigBoard() {
  const { user } = useAuth()
  const [postings, setPostings] = useState([])
  const [appliedIds, setAppliedIds] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [when, setWhen] = useState('all') // all | today | week
  const [sort, setSort] = useState('soonest')
  const [showPostModal, setShowPostModal] = useState(false)
  const [applyTarget, setApplyTarget] = useState(null)
  const [editTarget, setEditTarget] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      if (USE_SUPABASE) {
        const [gigs, applied] = await Promise.all([getGigPostings(user?.id), getAppliedGigIds(user)])
        if (cancelled) return
        setPostings(gigs)
        setAppliedIds(applied)
      } else {
        const seed = await getGigPostings()
        if (cancelled) return
        setPostings(loadPostings(seed))
        setAppliedIds(loadApplied())
      }
      if (!cancelled) setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
    // Only re-run if who's signed in changes (affects "mine" flags + applied ids).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  // Mock-mode-only persistence — a real Supabase project is the source of
  // truth once connected, so writing a local snapshot would just be dead data.
  useEffect(() => {
    if (!USE_SUPABASE && !loading) localStorage.setItem(POSTINGS_KEY, JSON.stringify(postings))
  }, [postings, loading])

  useEffect(() => {
    if (!USE_SUPABASE && !loading) localStorage.setItem(APPLIED_KEY, JSON.stringify(appliedIds))
  }, [appliedIds, loading])

  const locations = useMemo(() => [...new Set(postings.map((g) => g.location))].sort(), [postings])

  const visible = useMemo(() => {
    // Hide past postings from everyone else, but always let a host see their
    // own — otherwise a stale posting just silently vanishes for the one
    // person who'd actually want to know it's there (this is exactly what
    // made a past-dated test posting look like a lost/failed post).
    let list = postings.filter((g) => g.mine || daysUntil(g.date) >= 0)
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

  // Only actually writes to gig_postings when someone is signed in (RLS
  // requires auth.uid() = poster_id) — a logged-out visitor in live mode
  // falls back to the same local-only preview mock mode always used, instead
  // of silently failing the real insert. Lets errors from a genuine failure
  // (signed in, but the write still fails) propagate so PostGigModal can
  // show something instead of hanging forever.
  const handleCreate = async (form) => {
    if (USE_SUPABASE && user) {
      const created = await createGigPosting(form, user)
      setPostings((prev) => [created, ...prev])
    } else {
      await new Promise((r) => setTimeout(r, 450)) // simulate request
      const posting = {
        ...form,
        id: `g-local-${Date.now()}`,
        applicantCount: 0,
        postedAt: new Date().toISOString(),
        mine: true,
      }
      setPostings((prev) => [posting, ...prev])
    }
    setShowPostModal(false)
  }

  // Same real-vs-demo branching as handleCreate above. Backs the "Edit"
  // button on a posting you own (GigCard.jsx), reusing PostGigModal in its
  // edit-mode form.
  const handleUpdate = async (gigId, form) => {
    if (USE_SUPABASE && user) {
      const updated = await updateGigPosting(gigId, form, user.id)
      setPostings((prev) => prev.map((g) => (g.id === gigId ? updated : g)))
    } else {
      await new Promise((r) => setTimeout(r, 450)) // simulate request
      setPostings((prev) => prev.map((g) => (g.id === gigId ? { ...g, ...form } : g)))
    }
    setEditTarget(null)
  }

  // Backs the "Delete" button on a posting you own. Errors propagate to
  // GigCard so it can show something instead of silently doing nothing.
  const handleDelete = async (gigId) => {
    if (USE_SUPABASE && user) {
      await deleteGigPosting(gigId)
    } else {
      await new Promise((r) => setTimeout(r, 350)) // simulate request
    }
    setPostings((prev) => prev.filter((g) => g.id !== gigId))
  }

  // Same fallback shape as handleCreate above. Errors propagate to
  // ApplyGigModal instead of being silently dropped.
  const handleApply = async (gigId) => {
    if (USE_SUPABASE && user) {
      await applyToGig(gigId, user)
    } else {
      await new Promise((r) => setTimeout(r, 450)) // simulate request
    }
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

      {loading ? (
        <p className="gig-board-empty">Loading gigs…</p>
      ) : (
        <>
          <p className="gig-board-count">{visible.length} open gig{visible.length !== 1 && 's'}</p>
          <div className="gig-board-list">
            {visible.map((g) => (
              <GigCard
                key={g.id}
                gig={g}
                applied={appliedIds.includes(g.id)}
                onApply={setApplyTarget}
                onEdit={setEditTarget}
                onDelete={handleDelete}
              />
            ))}
          </div>
          {visible.length === 0 && (
            <div className="gig-board-empty">
              No open gigs match your filters. Try widening your search, or be the first to post one.
            </div>
          )}
        </>
      )}

      {showPostModal && <PostGigModal onClose={() => setShowPostModal(false)} onSubmit={handleCreate} />}
      {editTarget && (
        <PostGigModal
          gig={editTarget}
          onClose={() => setEditTarget(null)}
          onSubmit={(form) => handleUpdate(editTarget.id, form)}
        />
      )}
      {applyTarget && (
        <ApplyGigModal
          gig={applyTarget}
          onClose={() => setApplyTarget(null)}
          onSubmit={handleApply}
        />
      )}
    </div>
  )
}
