import { Info } from 'lucide-react'
import { Badge } from './Badge'

/** Пометка у чисел, которые пока не приходят с экранов. */
export function DemoBadge({
  what,
}: {
  /** Что именно показано для примера: «статус и связь». */
  what: string
}) {
  return (
    <Badge tone="warning">
      <Info size={13} aria-hidden="true" />
      Демо-данные: {what}
    </Badge>
  )
}
