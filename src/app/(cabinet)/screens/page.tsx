import type { Metadata } from 'next'
import { ScreenTotals } from '@/components/screens/ScreenTotals'
import { ScreensView } from '@/components/screens/ScreensView'
import { advertiserOptions } from '@/lib/data/advertisers'
import { NoScreens, ScreensPage, loadScreens } from './shared'

export const metadata: Metadata = { title: 'Экраны' }

export default function Page() {
  return (
    <ScreensPage>
      <Screens />
    </ScreensPage>
  )
}

async function Screens() {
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
      />
    </>
  )
}
