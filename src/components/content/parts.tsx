'use client'

import { useRef } from 'react'
import { useInView } from 'framer-motion'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { MediaThumb } from '@/components/ui/MediaUpload'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { fileHref } from '@/lib/files'
import type { VideoListProps } from './VideoTable'

/**
 * Первый кадр ролика, клик открывает видео. Кадр грузим, только когда строка
 * рядом с экраном: иначе список сразу запросил бы все файлы.
 */
export function VideoThumb({
  video,
  className,
}: {
  video: Pick<VideoRow, 'name' | 'file'>
  className?: string
}) {
  const ref = useRef<HTMLAnchorElement>(null)
  const near = useInView(ref, { once: true, margin: '200px' })
  return (
    <a
      ref={ref}
      href={fileHref(video.file)}
      target="_blank"
      rel="noopener"
      aria-label={`Открыть ролик ${video.name}`}
      className={cn(
        'block aspect-video overflow-hidden rounded-md bg-forest focus-ring',
        className,
      )}
    >
      {near && <MediaThumb file={video.file} />}
    </a>
  )
}

/** Экраны ролика: до трёх — именами, больше — раскрывающимся списком. */
export function ScreenNames({
  video,
  screens,
}: {
  video: VideoRow
  screens: ScreenRow[]
}) {
  const names = screens
    .filter((s) => video.screenIds.includes(s.id))
    .map((s) => (s.state === 'disabled' ? `${s.name} (отключён)` : s.name))
  const all = (
    <span className="[overflow-wrap:anywhere]">{names.join(', ')}</span>
  )
  if (names.length <= 3) return all
  return (
    <details>
      <summary className="cursor-pointer font-semibold text-ink focus-ring">
        Экранов: {names.length}
      </summary>
      <p className="mt-1">{all}</p>
    </details>
  )
}

export function VideoActions({
  video,
  onEdit,
  onDelete,
  deletingId,
}: { video: VideoRow } & NonNullable<VideoListProps['actions']>) {
  const deleting = deletingId === video.id
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="secondary"
        className="aria-disabled:opacity-40"
        onClick={() => onEdit(video.id)}
        aria-disabled={deleting || undefined}
        aria-label={`Изменить ролик ${video.name}`}
      >
        <Pencil size={14} aria-hidden="true" />
        Изменить
      </Button>
      {/* Не disabled: на кнопку вернётся фокус после вопроса об удалении. */}
      <Button
        size="sm"
        variant="danger"
        className="aria-disabled:opacity-40"
        onClick={() => onDelete(video)}
        aria-disabled={deleting || undefined}
        aria-label={`${deleting ? 'Удаляем' : 'Удалить'} ролик ${video.name}`}
      >
        <Trash2 size={14} aria-hidden="true" />
        {deleting ? 'Удаляем…' : 'Удалить'}
      </Button>
    </div>
  )
}
