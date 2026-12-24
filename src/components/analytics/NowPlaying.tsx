'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { fileHref, type AttachedFile } from '@/lib/files'
import { formatSeconds } from '@/lib/videos'

/**
 * Ролик, который идёт на экране: предпросмотр без звука, ход — от самого
 * видео. Строку закрыли — компонент исчез, и видео остановилось.
 */
export function NowPlaying({
  name,
  file,
  duration,
}: {
  name: string
  file: AttachedFile
  /** Длительность из карточки ролика — пока файл не ответил свою. */
  duration: number
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(duration)

  useEffect(() => {
    // Кто просил меньше движения — запускает сам.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Браузер может запретить автозапуск: тогда остаётся кнопка.
    ref.current?.play().catch(() => {})
  }, [])

  if (failed) {
    return (
      <p className="flex aspect-video items-center justify-center rounded-lg bg-hatch px-4 text-center text-sm text-ink-muted">
        Предпросмотр не загрузился. На экране идёт «{name}».
      </p>
    )
  }

  const share = Math.min(100, (time / length) * 100)
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-forest">
      <div className="relative aspect-video">
        <video
          ref={ref}
          src={fileHref(file)}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={`Предпросмотр: ${name}`}
          className="h-full w-full object-cover"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            const own = e.currentTarget.duration
            if (Number.isFinite(own) && own > 0) setLength(own)
          }}
        />
        <span className="absolute left-2 top-2 rounded-full bg-indigo-500 px-2.5 py-1 text-[11px] font-bold uppercase leading-none text-white">
          Сейчас на экране
        </span>
      </div>
      <div className="flex items-center gap-3 px-2 py-1.5">
        <button
          type="button"
          aria-label={playing ? 'Пауза' : 'Воспроизвести'}
          onClick={() => {
            const video = ref.current
            if (!video) return
            if (video.paused) video.play().catch(() => {})
            else video.pause()
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink hover:bg-ink/10 focus-ring"
        >
          {playing ? (
            <Pause size={16} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={16} fill="currentColor" aria-hidden="true" />
          )}
        </button>
        <span className="shrink-0 text-xs text-ink-soft tnum">
          {Math.floor(time)} / {formatSeconds(Math.round(length))}
        </span>
        <span
          aria-hidden="true"
          className="h-1.5 min-w-6 flex-1 overflow-hidden rounded-full bg-ink/25"
        >
          <span
            className="block h-full rounded-full bg-indigo-500"
            style={{ width: `${share}%` }}
          />
        </span>
        <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-success/30 bg-success/20 px-2 py-0.5 text-[11px] font-bold text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-current motion-safe:animate-pulse" />
          LIVE
        </span>
      </div>
    </div>
  )
}
