import { CardItem } from '@/components/advertisers/CardItem'
import type { ScreenListProps } from './ScreenTable'
import {
  PickScreen,
  PowerSwitch,
  ScreenMenu,
  StateBadge,
  lastSeen,
  place,
} from './parts'

/** Экраны карточками: те же данные и действия, что в таблице. */
export function ScreenGrid({
  rows,
  picked,
  onPick,
  switching,
  onPower,
  onEdit,
  onAddVideo,
}: ScreenListProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {rows.map((s) => (
        <article
          key={s.id}
          className="flex min-w-0 flex-col rounded-xl border border-line bg-surface"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line p-4">
            {onPick && (
              <PickScreen
                screen={s}
                picked={picked}
                onPick={(id, on) => onPick([id], on)}
              />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
                {s.name}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-ink-muted [overflow-wrap:anywhere]">
                {s.code}
              </p>
            </div>
            <span className="-my-1 -mr-2 flex shrink-0 items-center gap-1">
              <StateBadge state={s.state} />
              <ScreenMenu screen={s} onEdit={onEdit} onAddVideo={onAddVideo} />
            </span>
          </div>
          <dl className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-3.5 p-4">
            <CardItem label="Локация" wide>
              {place(s)}
            </CardItem>
            <CardItem label="Разрешение">
              {s.width} × {s.height}
            </CardItem>
            <CardItem label="Прошивка">{s.firmware || '—'}</CardItem>
            <CardItem label="Последняя связь">{lastSeen(s)}</CardItem>
            <div className="flex items-end justify-end gap-2.5 text-[13px] text-ink-soft">
              <span aria-hidden="true">Питание</span>
              <PowerSwitch screen={s} switching={switching} onPower={onPower} />
            </div>
          </dl>
        </article>
      ))}
    </div>
  )
}
