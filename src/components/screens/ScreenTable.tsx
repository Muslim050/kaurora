import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { ScreenRow } from '@/lib/data/screens'
import { EditButton, StateBadge, lastSeen, place } from './parts'

export interface ScreenListProps {
  rows: ScreenRow[]
  /** Нет — правка роли не положена. */
  onEdit?: (id: string) => void
}

export function ScreenTable({ rows, onEdit }: ScreenListProps) {
  return (
    <Table className="min-w-[860px]">
      <thead>
        <tr>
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
