import { CardItem } from '@/components/advertisers/CardItem'
import { formatDay } from '@/lib/dates'
import { categoryLabel, formatSeconds } from '@/lib/videos'
import type { VideoListProps } from './VideoTable'
import { ScreenNames, VideoBadge, VideoMenu, VideoThumb } from './parts'

/** Ролики карточками: те же данные и действия, что в таблице. */
export function VideoGrid({ rows, screens, today, actions }: VideoListProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {rows.map((v) => (
        <article
          key={v.id}
          className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface"
        >
          <VideoThumb video={v} className="rounded-none" />
          <div className="flex items-start gap-2 border-b border-line p-4">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
                {v.name}
              </h3>
              <p className="mt-0.5 text-sm text-ink-soft [overflow-wrap:anywhere]">
                {v.advertiserName}
              </p>
              <div className="mt-2.5">
                <VideoBadge video={v} screens={screens} today={today} />
              </div>
            </div>
            <span className="-mr-2 -mt-1">
              <VideoMenu video={v} actions={actions} />
            </span>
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
        </article>
      ))}
    </div>
  )
}
