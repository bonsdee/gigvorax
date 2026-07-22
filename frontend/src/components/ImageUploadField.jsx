import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { uploadMedia } from '../api/storage'
import { MAX_IMAGE_MB } from '../utils/media'
import '../css/ImageUploadField.css'

// Shared "pick an image, see a live preview, get back a real Supabase
// Storage URL" field — used by PerformerProfileFields (avatar + cover) and
// Profile.jsx (account avatar). shape="circle" matches Profile's existing
// rounded avatar look; everything else uses the default square preview.
export default function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  ownerId,
  shape = 'square',
  fallbackLetter,
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFile = async (file) => {
    setError('')
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Images must be under ${MAX_IMAGE_MB}MB.`)
      return
    }
    setUploading(true)
    try {
      const url = await uploadMedia(file, folder, ownerId)
      onChange(url)
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const shapeClass = shape === 'circle' ? 'image-upload-box-circle' : 'image-upload-box-square'

  return (
    <div className="image-upload-field">
      {label && <label className="performer-onboarding-label">{label}</label>}
      <div className="image-upload-row">
        {value ? (
          <div className={`image-upload-box ${shapeClass}`}>
            <img src={value} alt="" className="image-upload-preview" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="image-upload-remove-btn"
              aria-label="Remove image"
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <div className={`image-upload-box image-upload-placeholder ${shapeClass}`}>
            {fallbackLetter ?? <ImagePlus size={16} className="image-upload-placeholder-icon" />}
          </div>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="image-upload-btn"
        >
          {uploading ? <Loader2 size={14} className="image-upload-spinner" /> : <ImagePlus size={14} />}
          {uploading ? 'Uploading…' : value ? 'Replace' : 'Upload'}
        </button>
      </div>
      {error && <p className="image-upload-error">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
      />
    </div>
  )
}
