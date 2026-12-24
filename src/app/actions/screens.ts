'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { getDb } from '@/db'
import { screens } from '@/db/schema'
import { requireRole } from '@/lib/auth'
import { isUniqueViolation, text, type FormState } from '@/lib/forms'
import { EDITORS } from '@/lib/roles'
import { readScreen } from '@/lib/screens'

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
