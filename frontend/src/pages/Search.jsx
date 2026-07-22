import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, SlidersHorizontal, LocateFixed, Loader2 } from 'lucide-react'
import PerformerCard from '../components/PerformerCard'
import { categories } from '../api/mockData'
import { getPerformers } from '../api/queries'
import { haversineDistanceKm } from '../utils/geo'
import '../css/Search.css'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(params.get('category') ?? '')
  const [location, setLocation] = useState('')
  const [maxPrice, setMaxPrice] = useState(50000)
  const [sort, setSort] = useState('rating')

  const [performers, setPerformers] = useState([])
  const [loading, setLoading] = useState(true)

  const [coords, setCoords] = useState(null) // { lat, lng } once "Near me" succeeds
  const [locating, setLocating] = useState(false)
  const [locateError, setLocateError] = useState('')

  useEffect(() => {
    let cancelled = false
    getPerformers().then((data) => {
      if (cancelled) return
      setPerformers(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const locations = useMemo(
    () => [...new Set(performers.map((p) => p.location))].sort(),
    [performers]
  )

  const findNearMe = () => {
    if (!navigator.geolocation) {
      setLocateError('Your browser doesn\'t support geolocation.')
      return
    }
    setLocating(true)
    setLocateError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setSort('distance')
        setLocating(false)
      },
      (err) => {
        setLocateError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Enable it in your browser settings to sort by distance.'
            : 'Couldn\'t get your location. Please try again.'
        )
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // `performers` loads asynchronously (starts as [] until getPerformers()
  // resolves) — it must be a dependency here too, not just `coords`, or this
  // permanently memoizes the empty initial array and Search never shows any
  // results once the real data arrives.
  const withDistance = useMemo(() => {
    if (!coords) return performers
    return performers.map((p) => ({
      ...p,
      distanceKm: haversineDistanceKm(coords.lat, coords.lng, p.lat, p.lng),
    }))
  }, [coords, performers])

  const results = useMemo(() => {
    let list = withDistance.filter((p) => {
      const q = query.toLowerCase()
      const matchesQuery = query
        ? p.name.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.location.toLowerCase().includes(q)
        : true
      const matchesCategory = category ? p.category === category : true
      const matchesLocation = location ? p.location === location : true
      const matchesPrice = p.priceFrom <= maxPrice
      return matchesQuery && matchesCategory && matchesLocation && matchesPrice
    })
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating)
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.priceFrom - b.priceFrom)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.priceFrom - a.priceFrom)
    if (sort === 'popular') list = [...list].sort((a, b) => b.views - a.views)
    if (sort === 'distance') list = [...list].sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity))
    return list
  }, [withDistance, query, category, location, maxPrice, sort])

  return (
    <div className="search-page">
      <h1 className="search-heading">Find your performer</h1>
      <p className="search-subheading">Browse verified bands, DJs, and solo artists ready to book.</p>

      <div className="search-filters-bar">
        <div className="search-input-wrap">
          <SearchIcon size={16} className="search-input-icon" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, genre, or area..."
            className="search-input"
          />
        </div>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setParams(e.target.value ? { category: e.target.value } : {}) }}
          className="search-select"
        >
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="search-select"
        >
          <option value="">All areas</option>
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="search-select"
        >
          <option value="rating">Top rated</option>
          <option value="popular">Most popular</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="distance" disabled={!coords}>Nearest first{coords ? '' : ' (share location)'}</option>
        </select>
        <button
          onClick={findNearMe}
          disabled={locating}
          className="search-near-me-btn"
        >
          {locating ? <Loader2 size={16} className="search-near-me-spinner" /> : <LocateFixed size={16} />}
          {coords ? 'Update my location' : 'Near me'}
        </button>
      </div>

      {locateError && <p className="search-locate-error">{locateError}</p>}
      {coords && !locateError && (
        <p className="search-locate-note">
          Showing distances from your current location. Switch the sort to "Nearest first" to rank by proximity.
        </p>
      )}

      <div className="search-budget-row">
        <SlidersHorizontal size={14} />
        <span>Max budget: ₱{maxPrice.toLocaleString()}</span>
        <input
          type="range"
          min={5000}
          max={50000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="search-budget-slider"
        />
      </div>

      {loading ? (
        <div className="search-loading">Loading performers…</div>
      ) : (
        <>
          <p className="search-results-count">{results.length} performer{results.length !== 1 && 's'} found</p>
          <div className="search-results-grid">
            {results.map((p) => <PerformerCard key={p.id} performer={p} />)}
          </div>
          {results.length === 0 && (
            <div className="search-empty-state">
              No performers match your filters. Try widening your search.
            </div>
          )}
        </>
      )}
    </div>
  )
}
