import { Film } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

export default function PortfolioGrid({ performerId }) {
  const { getPortfolio } = usePortfolio()
  const items = getPortfolio(performerId)

  if (items.length === 0) return null

  return (
    <div>
      <h2 className="mt-10 text-lg font-semibold text-ink-100">Portfolio</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} className="group relative aspect-square overflow-hidden rounded-xl border border-ink-800 bg-ink-950">
            {item.type === 'image' ? (
              <img
                src={item.url}
                alt={item.caption}
                loading="lazy"
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            ) : (
              <>
                <video src={item.url} muted loop autoPlay playsInline controls className="h-full w-full object-cover" />
                <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                  <Film size={10} /> {item.durationSec}s
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
