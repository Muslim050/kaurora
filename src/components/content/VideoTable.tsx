import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { formatDay } from '@/lib/dates'
import { categoryLabel, formatSeconds } from '@/lib/videos'
import { ScreenNames, VideoActions, VideoThumb } from './parts'

export interface VideoListProps {
  rows: VideoRow[]
  screens: ScreenRow[]
  /** Нет — правка и удаление роли не положены. */
  actions?: {
    onEdit: (id: string) => void
    onDelete: (video: VideoRow) => void
    /** Ролик, который сейчас удаляется. */
    deletingId: string | null
  }
}

export function VideoTable({ rows, screens, actions }: VideoListProps) {
  return (
    <Table className="min-w-[900px]">
      <thead>
        <tr>
          <Th>Ролик</Th>
          <Th>Бренд</Th>
          <Th>Экраны</Th>
          <Th>Дата размещения</Th>
          <Th>Длительность</Th>
          {actions && <Th>Действия</Th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((v) => (
          <Tr key={v.id}>
            <Td className="min-w-[260px]">
              <div className="flex items-start gap-3">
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
            <Td className="min-w-[130px] max-w-[180px] break-words">
              {v.advertiserName}
            </Td>
            <Td className="min-w-[170px] max-w-[240px]">
              <ScreenNames video={v} screens={screens} />
            </Td>
            <Td className="whitespace-nowrap tnum">
              {formatDay(v.placementDate)}
            </Td>
            <Td className="whitespace-nowrap tnum">
              {formatSeconds(v.duration)}
            </Td>
            {actions && (
              <Td>
                <VideoActions video={v} {...actions} />
              </Td>
            )}
          </Tr>
        ))}
      </tbody>
    </Table>
  )
}
