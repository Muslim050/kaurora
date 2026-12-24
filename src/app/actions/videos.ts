'use server'

import { revalidatePath } from 'next/cache'
import { eq, inArray } from 'drizzle-orm'
import { getDb } from '@/db'
import { advertisers, screens, videoScreens, videos } from '@/db/schema'
import { requireRole } from '@/lib/auth'
import { dropFile } from '@/lib/blob'
import { text, type FormState } from '@/lib/forms'
import { EDITORS } from '@/lib/roles'
import { isStale, isUuid, readVideo, screensError } from '@/lib/videos'

const refresh = () => {
  revalidatePath('/content')
  revalidatePath('/overview')
  revalidatePath('/analytics')
}

const GONE = 'Ролик не найден — возможно, его удалили'

/** Бренд и экраны из формы: есть ли они и можно ли их выбрать. */
async function checkLinks(
  advertiserId: string,
  screenIds: string[],
  /** Ролик при правке: его бренд и экраны остаются доступны. */
  current?: { advertiserId: string; screenIds: string[] },
): Promise<Record<string, string> | null> {
  const db = getDb()
  const [[brand], known] = await Promise.all([
    db
      .select({ status: advertisers.status })
      .from(advertisers)
      .where(eq(advertisers.id, advertiserId))
      .limit(1),
    db
      .select({
        id: screens.id,
        name: screens.name,
        isActive: screens.isActive,
      })
      .from(screens)
      .where(inArray(screens.id, screenIds)),
  ])
  const errors: Record<string, string> = {}
  if (!brand) errors.advertiserId = 'Бренд не найден'
  else if (
    brand.status === 'paused' &&
    advertiserId !== current?.advertiserId
  ) {
    errors.advertiserId = 'Бренд отключён'
  }
  const wrong = screensError(screenIds, known, current?.screenIds)
  if (wrong) errors.screenIds = wrong
  return Object.keys(errors).length ? errors : null
}

const links = (videoId: string, screenIds: string[]) =>
  screenIds.map((screenId) => ({ videoId, screenId }))

export async function createVideo(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  const user = await requireRole(EDITORS)
  const read = readVideo(fd)
  if (!read.ok) return { errors: read.errors }
  const { values, screenIds } = read
  const errors = await checkLinks(values.advertiserId, screenIds)
  if (errors) return { errors }

  const db = getDb()
  const id = crypto.randomUUID()
  // Одной транзакцией: ролик без экранов в списке не появится.
  await db.batch([
    db.insert(videos).values({ ...values, id, createdBy: user.name }),
    db.insert(videoScreens).values(links(id, screenIds)),
  ])

  refresh()
  return { ok: true, message: `Ролик «${values.name}» добавлен` }
}

/** Правка ролика. Заменённый файл удаляем из Blob. */
export async function updateVideo(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await requireRole(EDITORS)
  const id = text(fd, 'id', 36)
  const read = readVideo(fd)
  if (!read.ok) return { errors: read.errors }
  if (!isUuid(id)) return { error: GONE }
  const { values, screenIds } = read

  const db = getDb()
  const [[existing], assigned] = await Promise.all([
    db
      .select({
        advertiserId: videos.advertiserId,
        file: videos.file,
        updatedAt: videos.updatedAt,
      })
      .from(videos)
      .where(eq(videos.id, id))
      .limit(1),
    db
      .select({ screenId: videoScreens.screenId })
      .from(videoScreens)
      .where(eq(videoScreens.videoId, id)),
  ])
  if (!existing) return { error: GONE }
  if (isStale(fd, existing.updatedAt)) {
    return {
      error:
        'Ролик изменился, пока форма была открыта. Обновите страницу и проверьте его.',
    }
  }
  const errors = await checkLinks(values.advertiserId, screenIds, {
    advertiserId: existing.advertiserId,
    screenIds: assigned.map((a) => a.screenId),
  })
  if (errors) return { errors }

  // Ролик удалили между проверкой и записью — связи не вставятся, и база
  // откатит всё целиком.
  await db.batch([
    db.update(videos).set(values).where(eq(videos.id, id)),
    db.delete(videoScreens).where(eq(videoScreens.videoId, id)),
    db.insert(videoScreens).values(links(id, screenIds)),
  ])
  if (existing.file.pathname !== values.file.pathname) {
    await dropFile(existing.file)
  }

  refresh()
  return { ok: true, message: `Ролик «${values.name}» сохранён` }
}

/** Удалить ролик: его назначения на экраны база уберёт сама, файл — мы. */
export async function deleteVideo(id: string): Promise<FormState> {
  await requireRole(EDITORS)
  if (!isUuid(id)) return { error: GONE }
  const [removed] = await getDb()
    .delete(videos)
    .where(eq(videos.id, id))
    .returning({ name: videos.name, file: videos.file })
  // Уже удалён в другой вкладке — пусть исчезнет и из этого списка.
  refresh()
  if (!removed) return { error: GONE }
  await dropFile(removed.file)
  return { ok: true, message: `Ролик «${removed.name}» удалён` }
}
