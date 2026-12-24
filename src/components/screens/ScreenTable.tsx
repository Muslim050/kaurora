import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { ScreenRow } from '@/lib/data/screens'
import { EditButton, PickScreen, StateBadge, lastSeen, place } from './parts'

export interface ScreenListProps {
  rows: ScreenRow[]
  /** Нет — правка роли не положена. */
  onEdit?: (id: string) => void
  /** Отмеченные для ролика. Нет — отмечать роли не положено. */
  picked?: string[]
  onPick?: (id: string, on: boolean) => void
}

export function ScreenTable({ rows, onEdit, picked, onPick }: ScreenListProps) {
  return (
    <Table className="min-w-[860px]">
      <thead>
        <tr>
          {onPick && (
            <Th className="w-px pr-0">
              <span className="sr-only">Отметить</span>
            </Th>
          )}
          <Th>Экран</Th>
          <Th>Локация</Th>
          <Th>Статус</Th>
          <Th>Разрешение</Th>
          <Th>Прошивка</Th>
          <Th>Последняя связь</Th>
          {onEdit && <Th>Действия</Th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <Tr key={s.id}>
            {onPick && (
              <Td className="pr-0">
                <PickScreen screen={s} picked={picked} onPick={onPick} />
              </Td>
            )}
            <Td className="min-w-[170px]">
              <span className="block font-semibold text-ink [overflow-wrap:anywhere]">
                {s.name}
              </span>
              <span className="font-mono text-xs text-ink-muted">{s.code}</span>
            </Td>
            <Td className="min-w-[180px] max-w-[240px] [overflow-wrap:anywhere]">
              {place(s)}
            </Td>
            <Td>
              <StateBadge state={s.state} />
            </Td>
            <Td className="whitespace-nowrap tnum">
              {s.width} × {s.height}
            </Td>
            <Td className="tnum">{s.firmware || '—'}</Td>
            <Td className="whitespace-nowrap tnum">{lastSeen(s)}</Td>
            {onEdit && (
              <Td>
                <EditButton screen={s} onEdit={onEdit} />
              </Td>
            )}
          </Tr>
        ))}
      </tbody>
    </Table>
  )
}
