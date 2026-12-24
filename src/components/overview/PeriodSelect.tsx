'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { SelectField } from '@/components/ui/SelectField'
import { PERIODS, type Period } from '@/lib/analyticsQuery'
import { cn } from '@/lib/cn'

/** Период «Обзора» живёт в адресе: ?period=week. */
export function PeriodSelect({ period }: { period: Period }) {
  const router = useRouter()
  const [loading, startLoading] = useTransition()
  // Выбранное видно сразу, а числа подтянутся следом. «Назад» в браузере
  // меняет период снаружи — тогда берём его.
  const [picked, setPicked] = useState({ from: period, value: period })
  const value = picked.from === period || loading ? picked.value : period

  return (
    <div className={cn('w-40', loading && 'opacity-60')} aria-busy={loading}>
      <SelectField
        name="period"
        label="Период"
        value={value}
        onChange={(next) => {
          setPicked({ from: period, value: next as Period })
          startLoading(() =>
            router.replace(`/overview?period=${next}`, { scroll: false }),
          )
        }}
        options={Object.entries(PERIODS).map(([value, label]) => ({
          value,
          label,
        }))}
      />
    </div>
  )
}
