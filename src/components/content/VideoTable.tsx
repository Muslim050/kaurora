import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { formatDay } from '@/lib/dates'
import { categoryLabel, formatSeconds } from '@/lib/videos'
import { cn } from '@/lib/cn'
import { ScreenNames, VideoBadge, VideoMenu, VideoThumb } from './parts'

export interface VideoListProps {
  rows: VideoRow[]
  screens: ScreenRow[]
  /** Сегодня по Ташкенту — для статуса. */
  today: string
  /** Нет — правка и удаление роли не положены. */
  actions?: {
    onEdit: (id: string) => void
    onDelete: (video: VideoRow) => void
    /** Ролик, который сейчас удаляется. */
    deletingId: string | null
  }
}

const cell = 'py-3 align-middle'

export function VideoTable({ rows, screens, today, actions }: VideoListProps) {
  return (
    <Table className="min-w-[960px]">
      <thead>
        <tr>
          <Th>Ролик</Th>
          <Th>Бренд</Th>
          <Th>Экраны</Th>
          <Th>Статус</Th>
          <Th>Дата размещения</Th>
          <Th>Длительность</Th>
          <Th className="w-px">Действия</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((v) => (
          <Tr
            key={v.id}
            className={cn(actions?.deletingId === v.id && 'opacity-50')}
          >
            <Td className={`${cell} min-w-[280px]`}>
              <div className="flex items-center gap-3">
                <VideoThumb video={v} className="w-24 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold text-ink [overflow-wrap:anywhere]">
                    {v.name}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {categoryLabel(v.category)}
                  </span>
                </span>
              </div>
            </Td>
            <Td className={`${cell} min-w-[130px] max-w-[180px] break-words`}>
              {v.advertiserName}
            </Td>
            <Td className={`${cell} min-w-[170px] max-w-[260px]`}>
              <ScreenNames video={v} screens={screens} />
            </Td>
            <Td className={cell}>
              <VideoBadge video={v} screens={screens} today={today} />
            </Td>
            <Td className={`${cell} whitespace-nowrap tnum`}>
              {formatDay(v.placementDate)}
            </Td>
            <Td className={`${cell} whitespace-nowrap tnum`}>
              {formatSeconds(v.duration)}
            </Td>
            <Td className={cell}>
              <span className="flex justify-center">
                <VideoMenu video={v} actions={actions} />
              </span>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  )
}
