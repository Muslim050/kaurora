'use client'

import { Monitor, Percent, Wifi, WifiOff } from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import type { ScreenRow } from '@/lib/data/screens'
import { screenTotals } from '@/lib/screens'

/** Итоги сети. Отключённые экраны в них не входят. */
export function ScreenTotals({ rows }: { rows: ScreenRow[] }) {
  const { total, online, offline, disabled, rate } = screenTotals(rows)
  return (
    <div className="mb-6">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="В работе" value={total} icon={Monitor} />
        <StatCard
          label="Онлайн"
          value={online}
          icon={Wifi}
          tone="success"
          index={1}
        />
        <StatCard
          label="Офлайн"
          value={offline}
          icon={WifiOff}
          tone="danger"
          index={2}
        />
        <StatCard
          label="Доступность"
          value={
            rate === null
              ? '—'
              : `${rate.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} %`
          }
          icon={Percent}
          index={3}
        />
      </div>
      {disabled > 0 && (
        <p className="mt-2 text-xs text-ink-muted">
          Отключённых экранов: {disabled}, в итоги не входят.
        </p>
      )}
    </div>
  )
}
