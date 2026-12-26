import { Switch } from '@/components/ui/Switch'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { allOn } from '@/lib/screens'

/**
 * Питание выбранных экранов разом. Часть включена, часть нет — ползунок на
 * «Выкл.», поэтому «Вкл.» и «Выкл.» нажимаются сами: выключить можно, не
 * включая лишних.
 */
export function BulkPower({
  rows,
  busy,
  onSwitch,
}: {
  /** Выбранные экраны. */
  rows: ScreenRow[]
  busy: boolean
  onSwitch: (on: boolean) => void
}) {
  const on = rows.filter((s) => s.state === 'online').length
  return (
    <div
      role="group"
      aria-label="Питание выбранных экранов"
      className="flex items-center gap-3 border-line text-[13px] text-ink-soft lg:border-r lg:pr-6"
    >
      <span className={cn(!rows.length && 'opacity-45')}>Выбранные экраны</span>
      <Switch
        label={`Питание выбранных экранов: включено ${on} из ${rows.length}`}
        checked={allOn(rows)}
        disabled={!rows.length}
        busy={busy}
        onChange={onSwitch}
      />
      <span className="flex items-center gap-1">
        <Side
          label="Вкл."
          idle={busy || on === rows.length}
          onClick={() => onSwitch(true)}
        />
        <span aria-hidden="true">/</span>
        <Side
          label="Выкл."
          idle={busy || !on}
          onClick={() => onSwitch(false)}
        />
      </span>
    </div>
  )
}

function Side({
  label,
  idle,
  onClick,
}: {
  label: string
  /** Менять нечего. Не disabled: на кнопку вернётся фокус после вопроса. */
  idle: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-disabled={idle || undefined}
      onClick={() => {
        if (!idle) onClick()
      }}
      className="rounded-sm px-1 py-1.5 font-semibold text-ink underline-offset-2 hover:underline aria-disabled:cursor-default aria-disabled:text-ink-muted aria-disabled:no-underline focus-ring"
    >
      {label}
    </button>
  )
}
