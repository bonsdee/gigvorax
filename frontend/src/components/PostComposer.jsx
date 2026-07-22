import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Film, X, Loader2, AtSign } from 'lucide-react'
import { useTimeline } from '../context/TimelineContext'
import { getPerformers } from '../api/queries'
import { uploadMedia } from '../api/storage'
import { getVideoDuration, MAX_VIDEO_SECONDS, MAX_IMAGE_MB, MAX_VIDEO_MB } from '../utils/media'
import '../css/PostComposer.css'

export default function PostComposer({ performerId, ownerId }) {
  const { addPost } = useTimeline()
  const inputRef = useRef(null)
  // { type, file, previewUrl, durationSec } — previewUrl is a local object
  // URL just for the composer preview; the real Storage upload (see
  // handlePost below) doesn't happen until you actually hit "Post".
  const [pendingFile, setPendingFile] = useState(null)
  const [caption, setCaption] = useState('')
  const [taggedIds, setTaggedIds] = useState([])
  const [processing, setProcessing] = useState(false)
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState('')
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

  const taggable = performers.filter((p) => p.id !== performerId && !taggedIds.includes(p.id))

  const handleFile = async (file) => {
    setError('')
    const isVideo = file.type.startsWith('video/')
    const isImage = file.type.startsWith('image/')
    if (!isVideo && !isImage) {
      setError(`"${file.name}" isn't an image or video.`)
      return
    }
    const maxMb = isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB
    if (file.size > maxMb * 1024 * 1024) {
      setError(`"${file.name}" is over ${maxMb}MB.`)
      return
    }

    setProcessing(true)
    if (isVideo) {
      try {
        const duration = await getVideoDuration(file)
        if (duration > MAX_VIDEO_SECONDS) {
          setError(
            `"${file.name}" is ${Math.round(duration)}s — clips must be under ${MAX_VIDEO_SECONDS}s (shorts only). Trim it and try again.`
          )
        } else {
          setPendingFile({ type: 'video', file, previewUrl: URL.createObjectURL(file), durationSec: Math.round(duration) })
        }
      } catch {
        setError(`Couldn't read "${file.name}" — try a different file.`)
      }
    } else {
      setPendingFile({ type: 'image', file, previewUrl: URL.createObjectURL(file) })
    }
    setProcessing(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  const addTag = (id) => setTaggedIds((prev) => [...prev, id])
  const removeTag = (id) => setTaggedIds((prev) => prev.filter((t) => t !== id))

  const clearComposer = () => {
    if (pendingFile?.previewUrl) URL.revokeObjectURL(pendingFile.previewUrl)
    setPendingFile(null)
    setCaption('')
    setTaggedIds([])
    setError('')
  }

  // Uploads the file to Storage (see src/api/storage.js) only now, at post
  // time — not on file select — so a file you preview and then discard never
  // gets uploaded at all.
  const handlePost = async () => {
    if (!pendingFile) {
      setError('Add a photo or short clip first.')
      return
    }
    setError('')
    setPosting(true)
    try {
      const url = await uploadMedia(pendingFile.file, 'posts', ownerId)
      await addPost(performerId, {
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        type: pendingFile.type,
        url,
        durationSec: pendingFile.durationSec,
        caption: caption.trim(),
        taggedIds,
        likes: 0,
        postedAt: new Date().toISOString(),
      })
      URL.revokeObjectURL(pendingFile.previewUrl)
      setPendingFile(null)
      setCaption('')
      setTaggedIds([])
    } catch {
      setError('Could not upload your post. Please try again.')
    } finally {
      setPosting(false)
    }
  }

  return (
    <div className="post-composer">
      <h3 className="post-composer-title">Share an update</h3>
      <p className="post-composer-subtitle">
        Post a photo or short clip (under {MAX_VIDEO_SECONDS}s) to your timeline — add a caption and tag anyone you're
        performing with.
      </p>

      {error && <p className="post-composer-error">{error}</p>}

      {!pendingFile ? (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={processing}
          className="post-composer-upload-btn"
        >
          {processing ? <Loader2 size={16} className="post-composer-spinner" /> : <ImagePlus size={16} />}
          {processing ? 'Reading file…' : 'Add a photo or short clip'}
        </button>
      ) : (
        <div className="post-composer-form">
          <div className="post-composer-preview-box">
            {pendingFile.type === 'image' ? (
              <img src={pendingFile.previewUrl} alt="" className="post-composer-media" />
            ) : (
              <>
                <video src={pendingFile.previewUrl} muted loop autoPlay playsInline className="post-composer-media" />
                <span className="post-composer-duration-badge">
                  <Film size={10} /> {pendingFile.durationSec}s
                </span>
              </>
            )}
            <button
              onClick={clearComposer}
              className="post-composer-remove-preview-btn"
              aria-label="Remove"
            >
              <X size={13} />
            </button>
          </div>

          <textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            rows={2}
            placeholder="Write a caption…"
            className="post-composer-textarea"
          />

          {taggedIds.length > 0 && (
            <div className="post-composer-tag-list">
              {taggedIds.map((id) => {
                const p = performers.find((pf) => pf.id === id)
                if (!p) return null
                return (
                  <span
                    key={id}
                    className="post-composer-tag-pill"
                  >
                    <AtSign size={11} /> {p.name}
                    <button onClick={() => removeTag(id)} className="post-composer-tag-remove-btn">
                      <X size={11} />
                    </button>
                  </span>
                )
              })}
            </div>
          )}

          {taggable.length > 0 && (
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) addTag(e.target.value)
              }}
              className="post-composer-select"
            >
              <option value="">+ Tag a featured artist…</option>
              {taggable.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}

          <button
            onClick={handlePost}
            disabled={posting}
            className="post-composer-submit-btn"
          >
            {posting ? 'Posting…' : 'Post to timeline'}
          </button>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        hidden
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  )
}
