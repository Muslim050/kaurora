import type { ReactNode } from 'react'
import { Clapperboard, MapPin, Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { RowMenu } from '@/components/ui/RowMenu'
import { Switch } from '@/components/ui/Switch'
import { SCREEN_STATE, type ScreenState } from '@/lib/screens'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { formatMoment } from '@/lib/dates'

export function StateBadge({ state }: { state: ScreenState }) {
  return (
    <Badge tone={SCREEN_STATE[state].tone} dot>
      {SCREEN_STATE[state].label}
    </Badge>
  )
}

/** «Ташкент, Labzak 12» или прочерк. */
export const place = (s: Pick<ScreenRow, 'city' | 'address'>) =>
  [s.city, s.address].filter(Boolean).join(', ') || '—'

export const lastSeen = (s: ScreenRow) =>
  s.lastSeen ? formatMoment(s.lastSeen) : '—'

/** Отметка экрана для ролика. Отключённый не отмечают: ролик на нём не идёт. */
export function PickScreen({
  screen,
  picked = [],
  onPick,
}: {
  screen: ScreenRow
  picked?: string[]
  onPick: (id: string, on: boolean) => void
}) {
  const disabled = screen.state === 'disabled'
  return (
    // Поле нажатия больше самой отметки — удобно и пальцем.
    <label
      className={cn(
        '-m-2 flex h-9 w-9 shrink-0 items-center justify-center',
        disabled ? 'opacity-40' : 'cursor-pointer',
      )}
    >
      <input
        type="checkbox"
        aria-label={`Отметить экран ${screen.name}`}
        className="h-4 w-4 accent-[var(--color-indigo-500)]"
        checked={picked.includes(screen.id)}
        disabled={disabled}
        onChange={(e) => onPick(screen.id, e.target.checked)}
      />
    </label>
  )
}

export interface PowerProps {
  /** Экраны, у которых питание сейчас переключается. */
  switching?: ReadonlySet<string>
  /** Нет — переключать роли не положено, видно только положение. */
  onPower?: (id: string, on: boolean) => void
}

/** Питание экрана: положение совпадает со статусом «Онлайн». */
export function PowerSwitch({
  screen,
  switching,
  onPower,
}: { screen: ScreenRow } & PowerProps) {
  return (
    <Switch
      label={`Питание: ${screen.name}`}
      checked={screen.state === 'online'}
      disabled={!onPower || screen.state === 'disabled'}
      busy={switching?.has(screen.id)}
      onChange={(on) => onPower?.(screen.id, on)}
    />
  )
}

export interface ScreenActionHandlers {
  /** Нет — правка роли не положена. */
  onEdit?: (id: string) => void
  /** Поставить ролик на один этот экран. */
  onAddVideo?: (id: string) => void
}

/** Меню «…» экрана. Карта доступна всем, остальное — кому положена правка. */
export function ScreenMenu({
  screen,
  onEdit,
  onAddVideo,
}: { screen: ScreenRow } & ScreenActionHandlers) {
  const located = screen.lat !== null && screen.lng !== null
  return (
    <RowMenu
      label={`Действия: ${screen.name}`}
      actions={[
        ...(onEdit
          ? [
              {
                label: 'Изменить',
                icon: Pencil,
                onClick: () => onEdit(screen.id),
              },
            ]
          : []),
        // На отключённом экране ролик не идёт.
        ...(onAddVideo && screen.state !== 'disabled'
          ? [
              {
                label: 'Добавить видео',
                icon: Clapperboard,
                onClick: () => onAddVideo(screen.id),
              },
            ]
          : []),
        {
          label: located ? 'Показать на карте' : 'Координаты не указаны',
          icon: MapPin,
          href: `/screens/map?screen=${screen.id}`,
          disabled: !located,
        },
      ]}
    />
  )
}

/** Отметить все найденные разом; часть отмечена — черта вместо галочки. */
export function PickAll({
  rows,
  picked = [],
  onPickAll,
  children,
}: {
  /** Все найденные, не только страница. */
  rows: ScreenRow[]
  picked?: string[]
  onPickAll: (ids: string[], on: boolean) => void
  children?: ReactNode
}) {
  const ids = rows.filter((s) => s.state !== 'disabled').map((s) => s.id)
  const count = ids.filter((id) => picked.includes(id)).length
  const all = ids.length > 0 && count === ids.length
  return (
    <label
      className={cn(
        'flex items-center gap-2.5 text-[13px] font-semibold text-ink-soft',
        ids.length ? 'cursor-pointer' : 'opacity-40',
      )}
    >
      <input
        type="checkbox"
        aria-label={`Отметить все найденные экраны: ${ids.length}`}
        className="h-4 w-4 accent-[var(--color-indigo-500)]"
        checked={all}
        disabled={!ids.length}
        ref={(el) => {
          if (el) el.indeterminate = count > 0 && !all
        }}
        onChange={(e) => onPickAll(ids, e.target.checked)}
      />
      {children}
    </label>
  )
}
