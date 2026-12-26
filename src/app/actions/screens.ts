'use server'

import { revalidatePath } from 'next/cache'
import { and, eq, inArray } from 'drizzle-orm'
import { getDb } from '@/db'
import { screens } from '@/db/schema'
import { requireRole } from '@/lib/auth'
import { isUniqueViolation, text, type FormState } from '@/lib/forms'
import { EDITORS } from '@/lib/roles'
import { readScreen } from '@/lib/screens'
import { screenLink } from '@/lib/telemetry'
import { isUuid } from '@/lib/videos'

const TAKEN = { errors: { code: 'Экран с таким ID уже есть' } }

/** Список и карта — вкладки одного раздела; в «Контенте» экраны выбирают. */
const refresh = () => {
  revalidatePath('/screens')
  revalidatePath('/screens/map')
  revalidatePath('/content')
  revalidatePath('/overview')
  revalidatePath('/analytics')
}

export async function createScreen(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireRole(EDITORS)
  const read = readScreen(fd)
  if (!read.ok) return { errors: read.errors }

  try {
    await getDb().insert(screens).values(read.values)
  } catch (err) {
    if (isUniqueViolation(err)) return TAKEN
    throw err
  }

  refresh()
  return { ok: true, message: `Экран «${read.values.name}» добавлен` }
}

export async function updateScreen(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireRole(EDITORS)
  const read = readScreen(fd)
  if (!read.ok) return { errors: read.errors }

  try {
    const saved = await getDb()
      .update(screens)
      .set({ ...read.values, isActive: fd.get('isActive') === 'on' })
      .where(eq(screens.id, text(fd, 'id', 36)))
      .returning({ id: screens.id })
    if (!saved.length) return { error: 'Экран не найден' }
  } catch (err) {
    if (isUniqueViolation(err)) return TAKEN
    throw err
  }

  refresh()
  return { ok: true, message: `Экран «${read.values.name}» сохранён` }
}

/**
 * Включить или выключить экраны. Меняется состояние в кабинете: на само
 * устройство команда не уходит. Кто уже в нужном положении, того не трогаем,
 * иначе у экрана без связи сдвинулось бы время последней связи.
 */
export async function setScreensPower(
  ids: string[],
  on: boolean,
): Promise<{ ok: boolean; message?: string; error?: string }> {
  await requireRole(EDITORS)
  const wanted = Array.isArray(ids)
    ? [...new Set(ids)].filter((id) => typeof id === 'string' && isUuid(id))
    : []
  if (!wanted.length || typeof on !== 'boolean') {
    return { ok: false, error: 'Выберите экраны' }
  }

  const db = getDb()
  const rows = await db
    .select()
    .from(screens)
    .where(and(inArray(screens.id, wanted), eq(screens.isActive, true)))
  if (!rows.length) {
    return { ok: false, error: 'Экран не найден или отключён' }
  }

  const now = new Date()
  const changed = rows.filter(
    (s) =>
      screenLink(s.code, { on: s.powerOn, at: s.powerAt }, now).online !== on,
  )
  if (changed.length) {
    await db
      .update(screens)
      .set({ powerOn: on, powerAt: now })
      .where(
        inArray(
          screens.id,
          changed.map((s) => s.id),
        ),
      )
  }

  refresh()
  return {
    ok: true,
    message:
      rows.length === 1
        ? `Экран «${rows[0].name}» ${on ? 'включён' : 'выключен'}`
        : `${on ? 'Включено' : 'Выключено'} экранов: ${changed.length}`,
  }
}
