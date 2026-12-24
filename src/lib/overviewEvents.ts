import type { NetScreen } from './analytics'

export interface NetworkEvent {
  id: string
  kind: 'video' | 'offline'
  title: string
  details: string
  at: Date
}

/** Последние события сети: новые ролики и экраны, потерявшие связь. */
export function recentEvents(
  screens: NetScreen[],
  videos: { id: string; name: string; screenIds: string[]; createdAt: Date }[],
  max = 6,
): NetworkEvent[] {
  return [
    ...videos.map((v) => ({
      id: v.id,
      kind: 'video' as const,
      title: 'Ролик добавлен',
      details: `«${v.name}», экранов: ${v.screenIds.length}`,
      at: v.createdAt,
    })),
    ...screens.flatMap((s) =>
      s.state === 'offline' && s.lastSeen
        ? [
            {
              id: s.id,
              kind: 'offline' as const,
              title: 'Экран без связи',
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
