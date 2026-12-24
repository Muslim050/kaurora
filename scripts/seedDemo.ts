/**
 * Ролики для показа платформы: без них показы и занятость — по нулям.
 *
 *   npm run db:seed:demo   загрузить ролики и назначить их на экраны
 *
 * Сначала db:seed. Файлы уходят в Vercel Blob, нужен BLOB_READ_WRITE_TOKEN.
 * Если хоть один ролик уже есть, скрипт ничего не делает.
 */
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { del, put } from '@vercel/blob'
import { asc, eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { advertisers, screens, videoScreens, videos } from '../src/db/schema'
import type { AttachedFile } from '../src/lib/files'
import { addDays, todayTashkent } from '../src/lib/week'

const CLIPS = [
  {
    name: 'Coca-Cola — New Taste 2027',
    brand: 'Coca-Cola',
    category: 'beverages',
    file: 'new-taste.mp4',
    duration: 15,
    startsIn: -14,
  },
  {
    name: 'Winter Sale',
    brand: 'Beeline',
    category: 'telecom',
    file: 'winter-sale.mp4',
    duration: 20,
    startsIn: -10,
    /** Не на всех экранах: строки аналитики тогда различаются. */
    skipEvery: 4,
  },
  {
    name: 'New Year Promo',
    brand: 'Coca-Cola',
    category: 'events',
    file: 'new-year.mp4',
    duration: 30,
    startsIn: -9,
    skipEvery: 5,
  },
  {
    name: 'Весенняя акция',
    brand: 'Beeline',
    category: 'telecom',
    file: 'winter-sale.mp4',
    duration: 20,
    startsIn: 7,
  },
]

const BRAND_COLORS: Record<string, string> = {
  'Coca-Cola': '#C62828',
  Beeline: '#B26A00',
}

async function main() {
  const db = getDb()
  if (await db.$count(videos)) {
    console.log('Ролики уже есть, не трогаем')
    return
  }
  const network = await db
    .select({ id: screens.id })
    .from(screens)
    .where(eq(screens.isActive, true))
    .orderBy(asc(screens.code))
  if (!network.length) {
    throw new Error('Экранов нет: сначала npm run db:seed')
  }

  // Бренд с таким названием уже ведут — ролики идут к нему.
  const known = await db
    .select({ id: advertisers.id, name: advertisers.name })
    .from(advertisers)
  const brandIds = new Map(known.map((a) => [a.name, a.id]))
  const newBrands = Object.keys(BRAND_COLORS)
    .filter((name) => !brandIds.has(name))
    .map((name) => ({ id: randomUUID(), name, color: BRAND_COLORS[name] }))
  for (const b of newBrands) brandIds.set(b.name, b.id)

  const uploaded: string[] = []
  try {
    const rows: (typeof videos.$inferInsert & { id: string })[] = []
    for (const clip of CLIPS) {
      const body = await readFile(join(__dirname, 'demo', clip.file))
      const blob = await put(`videos/${clip.file}`, body, {
        access: 'private',
        addRandomSuffix: true,
        contentType: 'video/mp4',
      })
      uploaded.push(blob.pathname)
      const file: AttachedFile = {
        name: clip.file,
        pathname: blob.pathname,
        size: body.byteLength,
        contentType: 'video/mp4',
        addedAt: new Date().toISOString(),
      }
      rows.push({
        id: randomUUID(),
        name: clip.name,
        advertiserId: brandIds.get(clip.brand)!,
        category: clip.category,
        placementDate: addDays(todayTashkent(), clip.startsIn),
        duration: clip.duration,
        width: 312,
        height: 624,
        file,
        createdBy: 'Демо-данные',
      })
    }
    const links = rows.flatMap((row, i) =>
      network
        .filter((_, n) => {
          const every = CLIPS[i].skipEvery
          return !every || (n + 1) % every !== 0
        })
        .map((screen) => ({ videoId: row.id, screenId: screen.id })),
    )

    const insertVideos = db.insert(videos).values(rows)
    const insertLinks = db.insert(videoScreens).values(links)
    await (newBrands.length
      ? db.batch([
          db.insert(advertisers).values(newBrands),
          insertVideos,
          insertLinks,
        ])
      : db.batch([insertVideos, insertLinks]))
    console.log(
      `Добавлено роликов: ${rows.length}, назначений: ${links.length}`,
    )
  } catch (err) {
    // Запись не удалась — загруженные файлы никому не нужны.
    if (uploaded.length) await del(uploaded)
    throw err
  }
}

main().then(
  () => process.exit(0),
  (e) => {
    console.error(e)
    process.exit(1)
  },
)
