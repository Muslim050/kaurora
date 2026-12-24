import type { NetScreen } from './analytics'

export type EventKind = 'video' | 'live' | 'offline'

export interface NetworkEvent {
  id: string
  kind: EventKind
  details: string
  at: Date
}

export const EVENT_KIND: Record<
  EventKind,
  { title: string; status: string; tone: 'success' | 'danger' | 'indigo' }
> = {
  video: { title: 'Ролик добавлен', status: 'Выполнено', tone: 'success' },
  live: { title: 'Ролик вышел в эфир', status: 'Активен', tone: 'indigo' },
  offline: { title: 'Экран без связи', status: 'Внимание', tone: 'danger' },
}

/** Последние события сети: новые ролики, выход в эфир, потеря связи. */
export function recentEvents(
  screens: NetScreen[],
  videos: {
    id: string
    name: string
    placementDate: string
    screenIds: string[]
    createdAt: Date
  }[],
  today: string,
  max = 6,
): NetworkEvent[] {
  const about = (v: (typeof videos)[number]) =>
    `«${v.name}», экранов: ${v.screenIds.length}`
  return [
    ...videos.map((v) => ({
      id: v.id,
      kind: 'video' as const,
      details: about(v),
      at: v.createdAt,
    })),
    ...videos
      .filter((v) => v.placementDate <= today)
      .map((v) => ({
        id: v.id,
        kind: 'live' as const,
        details: about(v),
        // Добавили уже после даты размещения — вышел, когда добавили.
        at: new Date(
          Math.max(
            Date.parse(`${v.placementDate}T00:00:00+05:00`),
            v.createdAt.getTime(),
          ),
        ),
      })),
    ...screens.flatMap((s) =>
      s.state === 'offline' && s.lastSeen
        ? [
            {
              id: s.id,
              kind: 'offline' as const,
              details: [s.name, s.city].filter(Boolean).join(', '),
              at: s.lastSeen,
            },
          ]
        : [],
    ),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, max)
}
