import { CardItem } from '@/components/advertisers/CardItem'
import type { ScreenListProps } from './ScreenTable'
import {
  PickAll,
  PickScreen,
  ScreenMenu,
  StateBadge,
  lastSeen,
  place,
} from './parts'

/** Экраны карточками: те же данные и действия, что в таблице. */
export function ScreenGrid({
  rows,
  found,
  picked,
  onPick,
  ...actions
}: ScreenListProps) {
  return (
    <div className="space-y-4">
      {onPick && (
        <PickAll rows={found} picked={picked} onPickAll={onPick}>
          Отметить все
        </PickAll>
      )}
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
                <ScreenMenu screen={s} {...actions} />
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
          </article>
        ))}
      </div>
    </div>
  )
}
