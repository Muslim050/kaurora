import { CardItem } from '@/components/advertisers/CardItem'
import type { ScreenListProps } from './ScreenTable'
import { EditButton, PickScreen, StateBadge, lastSeen, place } from './parts'

/** Экраны карточками: те же данные и действия, что в таблице. */
export function ScreenGrid({ rows, onEdit, picked, onPick }: ScreenListProps) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2 xl:grid-cols-3">
      {rows.map((s) => (
        <article
          key={s.id}
          className="flex min-w-0 flex-col rounded-xl border border-line bg-surface"
        >
          <div className="flex items-start justify-between gap-3 border-b border-line p-4">
            {onPick && (
              <PickScreen screen={s} picked={picked} onPick={onPick} />
            )}
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
                {s.name}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-ink-muted [overflow-wrap:anywhere]">
                {s.code}
              </p>
            </div>
            <span className="shrink-0">
              <StateBadge state={s.state} />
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
            <CardItem label="Последняя связь" wide>
              {lastSeen(s)}
            </CardItem>
          </dl>
          {onEdit && (
            <div className="flex justify-end border-t border-line px-3 py-2">
              <EditButton screen={s} onEdit={onEdit} />
            </div>
          )}
        </article>
      ))}
    </div>
  )
}
