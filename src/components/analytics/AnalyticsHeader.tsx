import type { ReactNode } from 'react'
import { PageHeader } from '@/components/PageHeader'
import { DemoBadge } from '@/components/ui/DemoBadge'

/** Шапка раздела: пока данные грузятся — без действий. */
export function AnalyticsHeader({ children }: { children?: ReactNode }) {
  return (
    <PageHeader
      title="Аналитика"
      badge={<DemoBadge what="показы, время работы и связь" />}
      subtitle="Показы и время работы по экранам за выбранный день."
    >
      {children}
    </PageHeader>
  )
}
