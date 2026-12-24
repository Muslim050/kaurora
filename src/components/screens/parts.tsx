import { Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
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

export function EditButton({
  screen,
  onEdit,
}: {
  screen: ScreenRow
  onEdit: (id: string) => void
}) {
  return (
    <Button
      size="sm"
      variant="secondary"
      onClick={() => onEdit(screen.id)}
      aria-label={`Изменить экран ${screen.name}`}
    >
      <Pencil size={14} aria-hidden="true" />
      Изменить
    </Button>
  )
}
