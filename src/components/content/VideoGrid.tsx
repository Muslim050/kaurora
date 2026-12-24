import { CardItem } from '@/components/advertisers/CardItem'
import { formatDay } from '@/lib/dates'
import { categoryLabel, formatSeconds } from '@/lib/videos'
import type { VideoListProps } from './VideoTable'
import { ScreenNames, VideoActions, VideoThumb } from './parts'

/** Ролики карточками: те же данные и действия, что в таблице. */
export function VideoGrid({ rows, screens, actions }: VideoListProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((v) => (
        <article
          key={v.id}
          className="flex min-w-0 flex-col rounded-xl border border-line bg-surface"
        >
          <VideoThumb video={v} />
          <div className="border-b border-line p-4">
            <h3 className="font-display text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
              {v.name}
            </h3>
            <p className="mt-0.5 text-sm text-ink-soft [overflow-wrap:anywhere]">
              {v.advertiserName}
            </p>
          </div>
          <dl className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-3.5 p-4">
            <CardItem label="Категория">{categoryLabel(v.category)}</CardItem>
            <CardItem label="Длительность">
              {formatSeconds(v.duration)}
            </CardItem>
            <CardItem label="Дата размещения" wide>
              {formatDay(v.placementDate)}
            </CardItem>
            <CardItem label="Экраны" wide>
              <ScreenNames video={v} screens={screens} />
            </CardItem>
          </dl>
          {actions && (
            <div className="flex justify-end border-t border-line px-3 py-2">
              <VideoActions video={v} {...actions} />
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
