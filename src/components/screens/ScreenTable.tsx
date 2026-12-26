import { MapPin, Monitor } from 'lucide-react'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import type { ScreenRow } from '@/lib/data/screens'
import {
  PickAll,
  PickScreen,
  PowerSwitch,
  ScreenMenu,
  StateBadge,
  lastSeen,
  place,
  type PowerProps,
  type ScreenActionHandlers,
} from './parts'

export interface ScreenListProps extends ScreenActionHandlers, PowerProps {
  /** Строки страницы. */
  rows: ScreenRow[]
  /** Все найденные — для «Отметить все». */
  found: ScreenRow[]
  /** Отмеченные для ролика. */
  picked?: string[]
  /** Нет — отмечать роли не положено. */
  onPick?: (ids: string[], on: boolean) => void
}

const cell = 'py-1.5 align-middle'

export function ScreenTable({
  rows,
  found,
  picked,
  onPick,
  switching,
  onPower,
  ...actions
}: ScreenListProps) {
  return (
    <Table className="min-w-[980px]">
      <thead>
        <tr>
          {onPick && (
            <Th className="w-px pr-0">
              <PickAll rows={found} picked={picked} onPickAll={onPick} />
            </Th>
          )}
          <Th>Экран / ID</Th>
          <Th>Питание</Th>
          <Th>Локация</Th>
          <Th>Статус</Th>
          <Th>Разрешение</Th>
          <Th>Прошивка</Th>
          <Th>Последняя связь</Th>
          <Th className="w-px">Действия</Th>
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <Tr key={s.id}>
            {onPick && (
              <Td className={`${cell} pr-0`}>
                <PickScreen
                  screen={s}
                  picked={picked}
                  onPick={(id, on) => onPick([id], on)}
                />
              </Td>
            )}
            <Td className={`${cell} min-w-[190px]`}>
              <span className="flex items-center gap-3">
                <Monitor
                  size={24}
                  strokeWidth={1.75}
                  className="shrink-0 text-ink"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block font-semibold leading-tight text-ink [overflow-wrap:anywhere]">
                    {s.name}
                  </span>
                  <span className="text-xs text-ink-muted tnum">{s.code}</span>
                </span>
              </span>
            </Td>
            <Td className={cell}>
              <PowerSwitch screen={s} switching={switching} onPower={onPower} />
            </Td>
            <Td className={`${cell} min-w-[200px] max-w-[300px]`}>
              <span className="flex items-center gap-2 [overflow-wrap:anywhere]">
                <MapPin size={16} className="shrink-0" aria-hidden="true" />
                {place(s)}
              </span>
            </Td>
            <Td className={cell}>
              <StateBadge state={s.state} />
            </Td>
            <Td className={`${cell} whitespace-nowrap tnum`}>
              {s.width} × {s.height}
            </Td>
            <Td className={`${cell} tnum`}>{s.firmware || '—'}</Td>
            <Td className={`${cell} whitespace-nowrap tnum`}>{lastSeen(s)}</Td>
            <Td className={cell}>
              <span className="flex justify-center">
                <ScreenMenu screen={s} {...actions} />
              </span>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  )
}
