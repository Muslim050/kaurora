import { Suspense, type ReactNode } from 'react'
import { MonitorPlay } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { NewScreen } from '@/components/screens/ScreenForm'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Loader } from '@/components/ui/Loader'
import { SubTabs } from '@/components/ui/SubTabs'
import { requireSection } from '@/lib/auth'
import { listScreens } from '@/lib/data/screens'
import { isEditor } from '@/lib/roles'
import { cityOptions } from '@/lib/screens'

const TABS = [
  { href: '/screens', label: 'Список' },
  { href: '/screens/map', label: 'Карта' },
]

export async function loadScreens() {
  const user = await requireSection('/screens')
  const rows = await listScreens()
  return { rows, cities: cityOptions(rows), canEdit: isEditor(user.role) }
}

/** Шапка и вкладки раздела — общие для списка и карты. */
export function ScreensPage({
  view,
  children,
}: {
  /** Справа от вкладок — переключатель вида. */
  view?: ReactNode
  children: ReactNode
}) {
  return (
    <>
      <PageHeader
        title="Экраны"
        badge={<DemoBadge what="статус и связь" />}
        subtitle="LED-экраны сети: где стоят, на связи ли и какое у них разрешение."
      >
        <Suspense>
          <CreateAction />
        </Suspense>
      </PageHeader>
      <SubTabs tabs={TABS}>
        <Suspense>{view}</Suspense>
      </SubTabs>
      <Suspense fallback={<Loader />}>{children}</Suspense>
    </>
  )
}

async function CreateAction() {
  const { rows, cities, canEdit } = await loadScreens()
  return canEdit && rows.length > 0 && <NewScreen cities={cities} />
}

export function NoScreens({ canEdit }: { canEdit: boolean }) {
  return (
    <EmptyState
      icon={MonitorPlay}
      title="Экранов пока нет"
      description="Добавьте экраны сети — потом на них можно будет назначать ролики."
      action={canEdit && <NewScreen cities={[]} />}
    />
  )
}
