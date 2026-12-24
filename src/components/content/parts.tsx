'use client'

import { useRef } from 'react'
import { useInView } from 'framer-motion'
import { Pencil, Play, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { MediaThumb } from '@/components/ui/MediaUpload'
import { RowMenu } from '@/components/ui/RowMenu'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { fileHref } from '@/lib/files'
import { VIDEO_STATE, videoState } from '@/lib/videos'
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

/** Статус ролика: связь экранов пока демо. */
export function VideoBadge({
  video,
  screens,
  today,
}: {
  video: VideoRow
  screens: ScreenRow[]
  today: string
}) {
  const { label, tone } = VIDEO_STATE[videoState(video, screens, today)]
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  )
}

/** Меню «…» ролика. Открыть может каждый, менять — кому положено. */
export function VideoMenu({
  video,
  actions,
}: {
  video: VideoRow
  actions: VideoListProps['actions']
}) {
  const deleting = actions?.deletingId === video.id
  return (
    <RowMenu
      label={`Действия: ${video.name}`}
      actions={[
        {
          label: 'Открыть ролик',
          icon: Play,
          href: fileHref(video.file),
          external: true,
          disabled: deleting,
        },
        ...(actions
          ? [
              {
                label: 'Изменить',
                icon: Pencil,
                onClick: () => actions.onEdit(video.id),
                disabled: deleting,
              },
              {
                label: deleting ? 'Удаляем…' : 'Удалить',
                icon: Trash2,
                tone: 'danger' as const,
                onClick: () => actions.onDelete(video),
                disabled: deleting,
              },
            ]
          : []),
      ]}
    />
  )
}
