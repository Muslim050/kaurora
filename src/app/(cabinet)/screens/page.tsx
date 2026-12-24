import type { Metadata } from 'next'
import { ScreenTotals } from '@/components/screens/ScreenTotals'
import { ScreensView } from '@/components/screens/ScreensView'
import { advertiserOptions } from '@/lib/data/advertisers'
import { SCREEN_STATES } from '@/lib/screens'
import { NoScreens, ScreensPage, loadScreens } from './shared'

export const metadata: Metadata = { title: 'Экраны' }

/** Статус в адресе: ?status=offline — ссылка с «Обзора». */
export default function Page({ searchParams }: PageProps<'/screens'>) {
  return (
    <ScreensPage>
      <Screens searchParams={searchParams} />
    </ScreensPage>
  )
}

async function Screens({
  searchParams,
}: Pick<PageProps<'/screens'>, 'searchParams'>) {
  const { status } = await searchParams
  const { rows, cities, canEdit } = await loadScreens()
  if (rows.length === 0) return <NoScreens canEdit={canEdit} />
  // Бренды нужны только форме ролика — наблюдателю их не грузим.
  const brands = canEdit ? await advertiserOptions() : []
  return (
    <>
      <ScreenTotals rows={rows} />
      <ScreensView
        rows={rows}
        cities={cities}
        brands={brands}
        canEdit={canEdit}
        status={SCREEN_STATES.find((s) => s === status)}
      />
    </>
  )
}
