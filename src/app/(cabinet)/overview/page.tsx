import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { NoScreens } from '../screens/shared'
import { OverviewView } from '@/components/overview/OverviewView'
import { PeriodSelect } from '@/components/overview/PeriodSelect'
import { linkButton } from '@/components/errors/ErrorScreen'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { Loader } from '@/components/ui/Loader'
import { networkOverview } from '@/lib/analytics'
import { isPeriod, periodDates, type Period } from '@/lib/analyticsQuery'
import { requireSection } from '@/lib/auth'
import { loadNetwork } from '@/lib/data/network'
import { isEditor } from '@/lib/roles'
import { recentEvents } from '@/lib/overviewEvents'

export const metadata: Metadata = { title: 'Обзор' }

type Props = Pick<PageProps<'/overview'>, 'searchParams'>

async function periodOf(searchParams: Props['searchParams']): Promise<Period> {
  const { period } = await searchParams
  return isPeriod(period) ? period : 'today'
}

/** Период живёт в адресе: ?period=week */
export default function Page({ searchParams }: PageProps<'/overview'>) {
  return (
    <>
      <PageHeader
        title="Обзор"
        badge={<DemoBadge what="связь, показы и публикации" />}
        subtitle="Сеть LED-экранов одним взглядом."
      >
        <Suspense>
          <Actions searchParams={searchParams} />
        </Suspense>
      </PageHeader>
      <Suspense fallback={<Loader />}>
        <Overview searchParams={searchParams} />
      </Suspense>
    </>
  )
}

async function Actions({ searchParams }: Props) {
  await requireSection('/overview')
  const period = await periodOf(searchParams)
  return (
    <>
      <PeriodSelect period={period} />
      {/* Обычная ссылка: файл за тот же период, что на странице. */}
      <a
        href={`/api/analytics/export?period=${period}`}
        download
        className={linkButton(true)}
      >
        <Download size={17} aria-hidden="true" />
        Скачать отчёт
      </a>
    </>
  )
}

async function Overview({ searchParams }: Props) {
  const user = await requireSection('/overview')
  const period = await periodOf(searchParams)
  const { screens, videos, now, today } = await loadNetwork()
  if (screens.length === 0) return <NoScreens canEdit={isEditor(user.role)} />
  return (
    <OverviewView
      data={networkOverview(
        screens,
        videos,
        today,
        now,
        periodDates(period, today),
      )}
      period={period}
      screens={screens}
      events={recentEvents(screens, videos, today)}
    />
  )
}
