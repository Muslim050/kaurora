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
  // Пока числа едут — показываем выбранное, потом всегда то, что в адресе:
  // период меняют и «Назад», и ссылка «Обзор» в меню.
  const [picked, setPicked] = useState(period)

  return (
    <div className={cn('w-40', loading && 'opacity-60')} aria-busy={loading}>
      <SelectField
        name="period"
        label="Период"
        value={loading ? picked : period}
        onChange={(next) => {
          setPicked(next as Period)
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
