import type { Metadata } from 'next'
import { ScreenMap } from '@/components/screens/ScreenMap'
import { NoScreens, ScreensPage, loadScreens } from '../shared'

export const metadata: Metadata = { title: 'Карта экранов' }

/** Выбранный экран живёт в адресе: ?screen=… — ссылка из списка. */
export default function Page({ searchParams }: PageProps<'/screens/map'>) {
  return (
    <ScreensPage map>
      <Screens searchParams={searchParams} />
    </ScreensPage>
  )
}

async function Screens({
  searchParams,
}: Pick<PageProps<'/screens/map'>, 'searchParams'>) {
  const { rows, cities, canEdit } = await loadScreens()
  if (rows.length === 0) return <NoScreens canEdit={canEdit} />
  const { screen } = await searchParams
  return (
    <ScreenMap
      rows={rows}
      cities={cities}
      initial={typeof screen === 'string' ? screen : null}
    />
  )
}
