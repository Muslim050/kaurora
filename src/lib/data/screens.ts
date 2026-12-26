import 'server-only'
import { cache } from 'react'
import { asc } from 'drizzle-orm'
import { getDb } from '@/db'
import { screens } from '@/db/schema'
import { requireRole } from '@/lib/auth'
import { STAFF } from '@/lib/roles'
import type { ScreenState } from '@/lib/screens'
import { screenLink } from '@/lib/telemetry'

/** Экраны сети со связью (пока демо). Один запрос на рендер. */
export const listScreens = cache(async () => {
  await requireRole(STAFF)
  const rows = await getDb().select().from(screens).orderBy(asc(screens.code))
  const now = new Date()
  return rows.map((s) => {
    const { online, lastSeen } = screenLink(
      s.code,
      { on: s.powerOn, at: s.powerAt },
      now,
    )
    const state: ScreenState = !s.isActive
      ? 'disabled'
      : online
        ? 'online'
        : 'offline'
    return {
      ...s,
      state,
      lastSeen: s.isActive ? lastSeen : null,
      /** Выключен из кабинета, а не потерял связь сам. */
      poweredOff: s.isActive && s.powerOn === false,
    }
  })
})

export type ScreenRow = Awaited<ReturnType<typeof listScreens>>[number]
