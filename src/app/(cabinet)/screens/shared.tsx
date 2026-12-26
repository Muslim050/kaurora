import { Suspense, type ReactNode } from 'react'
import Link from 'next/link'
import { List, MapPin, MonitorPlay } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { NewScreen } from '@/components/screens/ScreenForm'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { EmptyState } from '@/components/ui/EmptyState'
import { Loader } from '@/components/ui/Loader'
import { requireSection } from '@/lib/auth'
import { listScreens } from '@/lib/data/screens'
import { isEditor } from '@/lib/roles'
import { cityOptions } from '@/lib/screens'

export async function loadScreens() {
  const user = await requireSection('/screens')
  const rows = await listScreens()
  return { rows, cities: cityOptions(rows), canEdit: isEditor(user.role) }
}

/** Шапка раздела — общая для списка и карты; кнопка ведёт с одного на другое. */
export function ScreensPage({
  map = false,
  children,
}: {
  map?: boolean
  children: ReactNode
}) {
  return (
    <>
      <PageHeader
        title="Экраны"
        badge={<DemoBadge what="статус, связь и питание" />}
        subtitle="LED-экраны сети: где стоят, на связи ли и какое у них разрешение."
      >
        <Link
          href={map ? '/screens' : '/screens/map'}
          className="flex h-11 items-center gap-2 rounded-md border border-ink/25 bg-surface px-5 text-[13.5px] font-bold text-ink transition-colors hover:border-ink/60 focus-ring"
        >
          {map ? (
            <List size={18} aria-hidden="true" />
          ) : (
            <MapPin size={18} aria-hidden="true" />
          )}
          {map ? 'К списку' : 'Карта экранов'}
        </Link>
        <Suspense>
          <CreateAction />
        </Suspense>
      </PageHeader>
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
