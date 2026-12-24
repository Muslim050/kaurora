import type { Metadata } from 'next'
import { ScreenMap } from '@/components/screens/ScreenMap'
import { NoScreens, ScreensPage, loadScreens } from '../shared'

export const metadata: Metadata = { title: 'Карта экранов' }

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
  return <ScreenMap rows={rows} cities={cities} />
}
