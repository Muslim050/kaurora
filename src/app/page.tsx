import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { Loader } from '@/components/ui/Loader'
import { requireUser } from '@/lib/auth'
import { homeFor } from '@/lib/nav'

export default function Index() {
  return (
    <Suspense fallback={<Loader />}>
      <Start />
    </Suspense>
  )
}

/** У каждой роли свой стартовый раздел. */
async function Start(): Promise<never> {
  const user = await requireUser()
  redirect(homeFor(user.role))
}
