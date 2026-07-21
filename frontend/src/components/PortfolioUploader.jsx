import { useRef, useState } from 'react'
import { ImagePlus, Film, X, Loader2 } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'
import {
  getVideoDuration,
  MAX_VIDEO_SECONDS,
  MAX_IMAGE_MB,
  MAX_VIDEO_MB,
  MAX_PORTFOLIO_ITEMS,
} from '../utils/media'

export default function PortfolioUploader({ performerId }) {
  const { getPortfolio, addItem, removeItem } = usePortfolio()
  const items = getPortfolio(performerId)
  const inputRef = useRef(null)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')

  const handleFiles = async (fileList) => {
    setError('')
    const files = Array.from(fileList)
    if (items.length + files.length > MAX_PORTFOLIO_ITEMS) {
      setError(`You can showcase up to ${MAX_PORTFOLIO_ITEMS} portfolio items — remove something before adding more.`)
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    setProcessing(true)
    for (const file of files) {
      const isVideo = file.type.startsWith('video/')
      const isImage = file.type.startsWith('image/')

      if (!isVideo && !isImage) {
        setError(`"${file.name}" isn't an image or video — skipped.`)
        continue
      }

      const maxMb = isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB
      if (file.size > maxMb * 1024 * 1024) {
        setError(`"${file.name}" is over ${maxMb}MB — skipped.`)
        continue
      }

      if (isVideo) {
        try {
          const duration = await getVideoDuration(file)
          if (duration > MAX_VIDEO_SECONDS) {
            setError(
              `"${file.name}" is ${Math.round(duration)}s — portfolio clips must be under ${MAX_VIDEO_SECONDS}s (shorts only). Trim it and try again.`
            )
            continue
          }
          addItem(performerId, {
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            type: 'video',
            url: URL.createObjectURL(file),
            durationSec: Math.round(duration),
            caption: file.name.replace(/\.[^.]+$/, ''),
          })
        } catch {
          setError(`Couldn't read "${file.name}" — try a different file.`)
        }
      } else {
        addItem(performerId, {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          type: 'image',
          url: URL.createObjectURL(file),
          caption: file.name.replace(/\.[^.]+$/, ''),
        })
      }
    }
    setProcessing(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="rounded-2xl border border-ink-700/60 bg-ink-900 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink-100">Portfolio</h3>
          <p className="mt-1 text-sm text-ink-400">
            Show clients your best work — photos and short clips under {MAX_VIDEO_SECONDS}s only.
          </p>
        </div>
        <button
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="flex items-center gap-2 rounded-lg bg-gradient-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
        >
          {processing ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />}
          Add media
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          hidden
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {error && <p className="mt-3 rounded-lg bg-accent-500/10 px-3 py-2 text-xs text-accent-400">{error}</p>}

      {items.length === 0 ? (
        <p className="mt-5 rounded-xl border border-dashed border-ink-700 p-6 text-center text-sm text-ink-400">
          No portfolio media yet — add photos or a short highlight clip to stand out.
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="group relative aspect-square overflow-hidden rounded-xl border border-ink-800 bg-ink-950">
              {item.type === 'image' ? (
                <img src={item.url} alt={item.caption} className="h-full w-full object-cover" />
              ) : (
                <>
                  <video src={item.url} muted loop playsInline className="h-full w-full object-cover" />
                  <span className="pointer-events-none absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
                    <Film size={10} /> {item.durationSec}s
                  </span>
                </>
              )}
              <button
                onClick={() => removeItem(performerId, item.id)}
                className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1 text-white opacity-0 transition group-hover:opacity-100"
                aria-label="Remove"
              >
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
