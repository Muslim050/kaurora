import { cn } from '@/lib/cn'

/** Дорожка с ползунком; положение берёт у соседнего input.peer. */
const track =
  'relative h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface'

/** Переключатель, который действует сразу. Включённый — зелёный. */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  busy = false,
}: {
  checked: boolean
  onChange: (on: boolean) => void
  /** Имя для экранного диктора: «Питание: Labzak». */
  label: string
  disabled?: boolean
  /** Ждём ответ. Не disabled: иначе пропал бы фокус. */
  busy?: boolean
}) {
  return (
    // relative — иначе скрытый input растягивает таблицу. Отступы — чтобы
    // попасть пальцем было легко.
    <label
      className={cn(
        'relative -my-1.5 inline-flex shrink-0 py-1.5 align-middle',
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
        busy && 'cursor-progress',
      )}
    >
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        aria-busy={busy || undefined}
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          if (!busy) onChange(e.target.checked)
        }}
        className="peer sr-only"
      />
      <span aria-hidden="true" className={cn(track, 'peer-checked:bg-power')} />
    </label>
  )
}

/** Переключатель-строка: подпись, пояснение и ползунок; в форму уходит 'on'. */
export function SwitchRow({
  name,
  label,
  hint,
  defaultChecked,
}: {
  name: string
  label: string
  hint?: string
  defaultChecked?: boolean
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-line bg-paper/60 px-4 py-3">
      <span className="min-w-0">
        <span className="block text-[13.5px] font-semibold text-ink">
          {label}
        </span>
        {hint && <span className="block text-xs text-ink-muted">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        name={name}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(track, 'peer-checked:bg-indigo-500')}
      />
    </label>
  )
}
