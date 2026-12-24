export interface VideoMeta {
  /** Целых секунд, не меньше одной. */
  seconds: number
  width: number | null
  height: number | null
}

/** Дольше не ждём: длительность можно ввести и руками. */
const TIMEOUT_MS = 5000

/**
 * Длительность и размер кадра выбранного файла. null — браузер не знает
 * кодек (частая история с MOV) или файл повреждён.
 */
export function readVideoMeta(file: File): Promise<VideoMeta | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    const finish = (meta: VideoMeta | null) => {
      clearTimeout(timer)
      video.onloadedmetadata = null
      video.onerror = null
      video.removeAttribute('src')
      URL.revokeObjectURL(url)
      resolve(meta)
    }
    const timer = setTimeout(() => finish(null), TIMEOUT_MS)
    video.preload = 'metadata'
    video.muted = true
    video.onerror = () => finish(null)
    video.onloadedmetadata = () => {
      const { duration, videoWidth, videoHeight } = video
      finish(
        Number.isFinite(duration) && duration > 0
          ? {
              seconds: Math.max(1, Math.round(duration)),
              width: videoWidth || null,
              height: videoHeight || null,
            }
          : null,
      )
    }
    video.src = url
  })
}
