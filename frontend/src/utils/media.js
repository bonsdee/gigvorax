// Client-side validation for timeline post uploads. There's no backend
// storage yet, so files stay as in-memory object URLs for the session — see
// TimelineContext for the caveat on persistence.

export const MAX_VIDEO_SECONDS = 60 // "shorts only" — enforced client-side below
export const MAX_IMAGE_MB = 10
export const MAX_VIDEO_MB = 60
export const MAX_PORTFOLIO_ITEMS = 12

// Reads a video File's duration without uploading it anywhere — just loads
// metadata into an offscreen <video> element.
export function getVideoDuration(file) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    const url = URL.createObjectURL(file)
    video.src = url
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url)
      resolve(video.duration)
    }
    video.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read video metadata.'))
    }
  })
}
