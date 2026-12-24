import { Pencil } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SCREEN_STATE, type ScreenState } from '@/lib/screens'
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
