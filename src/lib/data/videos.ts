import 'server-only'
import { cache } from 'react'
import { asc, desc, eq } from 'drizzle-orm'
import { getDb } from '@/db'
import { advertisers, videoScreens, videos } from '@/db/schema'
import { requireRole } from '@/lib/auth'
import { STAFF } from '@/lib/roles'

/** Ролики с брендом и экранами: сначала новые. Один запрос на рендер. */
export const listVideos = cache(async () => {
  await requireRole(STAFF)
  const db = getDb()
  const [rows, links] = await Promise.all([
    db
      .select({
        video: videos,
        advertiserName: advertisers.name,
        advertiserLogo: advertisers.logo,
        advertiserColor: advertisers.color,
      })
      .from(videos)
      .innerJoin(advertisers, eq(advertisers.id, videos.advertiserId))
      .orderBy(
        desc(videos.placementDate),
        desc(videos.createdAt),
        asc(videos.id),
      ),
    db.select().from(videoScreens),
  ])
  const byVideo = Map.groupBy(links, (l) => l.videoId)
  return rows.map(({ video, ...brand }) => ({
    ...video,
    ...brand,
    screenIds: (byVideo.get(video.id) ?? []).map((l) => l.screenId),
  }))
})

export type VideoRow = Awaited<ReturnType<typeof listVideos>>[number]
