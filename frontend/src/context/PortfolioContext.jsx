import { createContext, useCallback, useContext, useState } from 'react'
import { performers } from '../api/mockData'

const PortfolioContext = createContext(null)

// Uploaded photos/clips live in memory for the session (object URLs die on
// reload anyway, and videos are too large to safely stash in localStorage
// like the rest of the app's demo state). Wiring this to real storage
// (S3, Supabase storage, or a Spring Boot upload endpoint) is the natural
// next step once the backend is live — see PortfolioProvider usage below.
function seedPortfolios() {
  const map = {}
  performers.forEach((p) => {
    map[p.id] = p.portfolio ?? []
  })
  return map
}

export function PortfolioProvider({ children }) {
  const [portfolios, setPortfolios] = useState(seedPortfolios)

  const getPortfolio = useCallback((performerId) => portfolios[performerId] ?? [], [portfolios])

  const addItem = useCallback((performerId, item) => {
    setPortfolios((prev) => ({
      ...prev,
      [performerId]: [item, ...(prev[performerId] ?? [])],
    }))
  }, [])

  const removeItem = useCallback((performerId, itemId) => {
    setPortfolios((prev) => {
      const current = prev[performerId] ?? []
      const target = current.find((i) => i.id === itemId)
      if (target?.url?.startsWith('blob:')) URL.revokeObjectURL(target.url)
      return { ...prev, [performerId]: current.filter((i) => i.id !== itemId) }
    })
  }, [])

  return (
    <PortfolioContext.Provider value={{ getPortfolio, addItem, removeItem }}>
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext)
  if (!ctx) throw new Error('usePortfolio must be used within PortfolioProvider')
  return ctx
}
