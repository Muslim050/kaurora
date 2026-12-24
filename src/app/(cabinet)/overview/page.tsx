import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { NoScreens } from '../screens/shared'
import { OverviewView } from '@/components/overview/OverviewView'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { Loader } from '@/components/ui/Loader'
import { networkOverview } from '@/lib/analytics'
import { requireSection } from '@/lib/auth'
import { loadNetwork } from '@/lib/data/network'
import { isEditor } from '@/lib/roles'
import { recentEvents } from '@/lib/overviewEvents'

export const metadata: Metadata = { title: 'Обзор' }

export default function Page() {
  return (
    <>
      <PageHeader
        title="Обзор"
        badge={<DemoBadge what="связь, показы и публикации" />}
        subtitle="Сеть LED-экранов одним взглядом."
      >
        <a
          href="/api/analytics/export"
          download
          title="Скачать показы за сегодня"
          className="flex h-11 items-center justify-center gap-2 rounded-md border border-ink/25 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink focus-ring"
        >
          <Download size={16} aria-hidden="true" />
          Отчёт за сегодня
        </a>
      </PageHeader>
      <Suspense fallback={<Loader />}>
        <Overview />
      </Suspense>
    </>
  )
}

async function Overview() {
  const user = await requireSection('/overview')
  const { screens, videos, now, today } = await loadNetwork()
  if (screens.length === 0) return <NoScreens canEdit={isEditor(user.role)} />
  return (
    <OverviewView
      data={networkOverview(screens, videos, today, now)}
      screens={screens}
      events={recentEvents(screens, videos)}
    />
  )
}
