import { Suspense } from 'react'
import type { Metadata } from 'next'
import { PageHeader } from '@/components/PageHeader'
import { NoScreens } from '../screens/shared'
import { AnalyticsView } from '@/components/analytics/AnalyticsView'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { Loader } from '@/components/ui/Loader'
import { analyticsRows } from '@/lib/analytics'
import { parseAnalyticsQuery } from '@/lib/analyticsQuery'
import { requireSection } from '@/lib/auth'
import { loadNetwork } from '@/lib/data/network'
import { isEditor } from '@/lib/roles'

export const metadata: Metadata = { title: 'Аналитика' }

/** День живёт в адресе: ?date=2026-12-23 */
export default function Page({ searchParams }: PageProps<'/analytics'>) {
  return (
    <>
      <PageHeader
        title="Аналитика"
        subtitle="Показы и время работы по экранам за выбранный день."
      >
        <DemoBadge what="показы, время работы и связь" />
      </PageHeader>
      <Suspense fallback={<Loader />}>
        <Analytics searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Analytics({
  searchParams,
}: Pick<PageProps<'/analytics'>, 'searchParams'>) {
  const user = await requireSection('/analytics')
  const sp = await searchParams
  const { screens, videos, now, today } = await loadNetwork()
  if (screens.length === 0) return <NoScreens canEdit={isEditor(user.role)} />

  const { date } = parseAnalyticsQuery((k) => String(sp[k] ?? ''), today)
  return (
    <AnalyticsView
      rows={analyticsRows(screens, videos, date, now)}
      files={videos.map(({ id, name, file }) => ({ id, name, file }))}
      date={date}
      today={today}
      now={now}
    />
  )
}
