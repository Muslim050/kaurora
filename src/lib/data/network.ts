import 'server-only'
import { cache } from 'react'
import { todayTashkent } from '@/lib/week'
import { listScreens } from './screens'
import { listVideos } from './videos'

/** Экраны и ролики для «Обзора» и аналитики на один момент времени. */
export const loadNetwork = cache(async () => {
  const [screens, videos] = await Promise.all([listScreens(), listVideos()])
  return { screens, videos, now: new Date(), today: todayTashkent() }
})
