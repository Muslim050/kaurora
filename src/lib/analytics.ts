/*
  ДЕМО-ДАННЫЕ. Показы и время работы даст API облака управления. Пока они
  выводятся из ID экрана и даты, поэтому не скачут между обновлениями.
  Экраны, ролики и их назначения настоящие. Интерфейс помечает «Демо-данные».
*/
import { matches } from './matches'
import type { ScreenState } from './screens'
import { hash } from './telemetry'
import { videoState } from './videos'
import { addDays } from './week'

export interface NetScreen {
  id: string
  name: string
  code: string
  city: string
  address: string
  state: ScreenState
  lastSeen: Date | null
  /** Выключен из кабинета, а не потерял связь сам. */
  poweredOff?: boolean
}

export interface NetVideo {
  id: string
  name: string
  /** Бренд: ролики одного бренда — одна кампания. */
  advertiserId: string
  duration: number
  /** С этой даты ролик идёт. */
  placementDate: string
  screenIds: string[]
}

export interface PlayLine {
  videoId: string
  name: string
  duration: number
  plays: number
  /** Сколько ролик был на экране, секунд. */
  seconds: number
}

const DAY = 86_400
const startOf = (date: string) => Date.parse(`${date}T00:00:00+05:00`)

/** Ролики, которые идут на экране в этот день. */
const onAir = (videos: NetVideo[], screenId: string, date: string) =>
  videos.filter(
    (v) => v.placementDate <= date && v.screenIds.includes(screenId),
  )

/** Сутки одного экрана. Сегодня — до этой минуты, офлайн — до обрыва связи. */
export function screenDay(
  screen: NetScreen,
  videos: NetVideo[],
  date: string,
  now: Date,
) {
  const start = startOf(date)
  const end = Math.min(
    start + DAY * 1000,
    now.getTime(),
    screen.state === 'offline' && screen.lastSeen
      ? screen.lastSeen.getTime()
      : Infinity,
  )
  const h = hash(`${screen.code}:${date}`)
  const uptime = 0.94 + (h % 60) / 1000
  const operating =
    screen.state === 'disabled'
      ? 0
      : Math.max(0, Math.round(((end - start) / 1000) * uptime))

  const live = onAir(videos, screen.id, date)
  // Реклама занимает 36–45 % эфира, ролики делят её почти поровну.
  const share = 0.36 + ((h >>> 8) % 90) / 1000
  const lines: PlayLine[] = live.map((v) => {
    const part = 0.9 + (hash(`${v.id}:${screen.code}:${date}`) % 200) / 1000
    const plays = Math.floor(
      ((operating * share) / live.length / v.duration) * part,
    )
    return {
      videoId: v.id,
      name: v.name,
      duration: v.duration,
      plays,
      seconds: plays * v.duration,
    }
  })
  const plays = lines.reduce((sum, l) => sum + l.plays, 0)
  return {
    operating,
    lines,
    plays,
    adSeconds: lines.reduce((sum, l) => sum + l.seconds, 0),
    /** Сколько показов было в плане: подтверждаются не все. */
    planned: Math.ceil(plays / (0.965 + ((h >>> 16) % 30) / 1000)),
    /** Ролик на экране прямо сейчас — только сегодня и на связи. */
    currentId:
      screen.state === 'online' &&
      live.length > 0 &&
      now.getTime() >= start &&
      now.getTime() < start + DAY * 1000
        ? live[(h + Math.floor(now.getTime() / 60_000)) % live.length].id
        : null,
  }
}

/** Строка аналитики: экран и его сутки. */
export function analyticsRows(
  screens: NetScreen[],
  videos: NetVideo[],
  date: string,
  now: Date,
) {
  return screens
    .filter((s) => s.state !== 'disabled')
    .map(({ id, name, code, city, address, state, lastSeen }) => {
      const day = screenDay(
        { id, name, code, city, address, state, lastSeen },
        videos,
        date,
        now,
      )
      return {
        id,
        name,
        code,
        place: [city, address].filter(Boolean).join(', '),
        state,
        lastSeen,
        ...day,
        currentName: videos.find((v) => v.id === day.currentId)?.name ?? null,
      }
    })
}

export type AnalyticsRow = ReturnType<typeof analyticsRows>[number]

/** Строки за несколько дней: показы и время складываются, ролики сводятся. */
export function periodRows(
  screens: NetScreen[],
  videos: NetVideo[],
  dates: string[],
  now: Date,
): AnalyticsRow[] {
  const [first, ...rest] = dates.map((d) =>
    analyticsRows(screens, videos, d, now),
  )
  return first.map((row, i) =>
    rest.reduce((sum, day) => {
      const next = day[i]
      const lines = new Map(sum.lines.map((l) => [l.videoId, l]))
      for (const l of next.lines) {
        const known = lines.get(l.videoId)
        lines.set(l.videoId, {
          ...l,
          plays: l.plays + (known?.plays ?? 0),
          seconds: l.seconds + (known?.seconds ?? 0),
        })
      }
      return {
        ...sum,
        operating: sum.operating + next.operating,
        plays: sum.plays + next.plays,
        planned: sum.planned + next.planned,
        adSeconds: sum.adSeconds + next.adSeconds,
        lines: [...lines.values()],
        currentId: sum.currentId ?? next.currentId,
        currentName: sum.currentName ?? next.currentName,
      }
    }, row),
  )
}

export type NetworkState = 'ok' | 'partial' | 'down' | 'empty'

/** Сеть работает, пока на связи хотя бы половина экранов. */
export const networkState = (online: number, total: number): NetworkState =>
  !total ? 'empty' : !online ? 'down' : online * 2 >= total ? 'ok' : 'partial'

/** Один отбор для таблицы и Excel. */
export const filterRows = (
  rows: AnalyticsRow[],
  { q, status }: { q: string; status: string },
) =>
  rows.filter(
    (r) =>
      (status !== 'online' && status !== 'offline'
        ? true
        : r.state === status) && matches(q, [r.name, r.code, r.place]),
  )

export function analyticsTotals(rows: AnalyticsRow[]) {
  const sum = (key: 'plays' | 'planned' | 'operating' | 'adSeconds') =>
    rows.reduce((total, r) => total + r[key], 0)
  return {
    screens: rows.length,
    online: rows.filter((r) => r.state === 'online').length,
    plays: sum('plays'),
    planned: sum('planned'),
    operating: sum('operating'),
    adSeconds: sum('adSeconds'),
  }
}

/** Мест под ролики в сетке одного экрана — для занятости. */
export const SLOTS = 6

/** Всё для «Обзора». Числа — из тех же строк, что в аналитике. */
export function networkOverview(
  screens: NetScreen[],
  videos: NetVideo[],
  today: string,
  now: Date,
  /** Дни, за которые считаем показы. */
  dates: string[] = [today],
) {
  const active = screens.filter((s) => s.state !== 'disabled')
  const totals = analyticsTotals(periodRows(active, videos, dates, now))

  // Семь полных суток: сегодняшние неполные выглядели бы провалом.
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 7)
    const day = analyticsTotals(analyticsRows(active, videos, date, now))
    return { date, plays: day.plays, planned: day.planned }
  })

  const deploy = { done: 0, pending: 0, failed: 0 }
  for (const s of active) {
    for (const v of videos) {
      if (!v.screenIds.includes(s.id)) continue
      if (s.state === 'online') deploy.done++
      // Экран без связи получит ролик, когда вернётся; часть попыток срывается.
      else if (hash(`${v.id}${s.code}`) % 4 === 0) deploy.failed++
      else deploy.pending++
    }
  }

  const booked = active.reduce(
    (sum, s) => sum + Math.min(SLOTS, onAir(videos, s.id, today).length),
    0,
  )
  const planned = videos
    .filter((v) => v.placementDate > today)
    .sort((a, b) => a.placementDate.localeCompare(b.placementDate))
  const next = planned[0]
  // «В эфире» — то же, что в «Контенте»: есть экран на связи.
  const live = videos.filter((v) => videoState(v, active, today) === 'live')

  return {
    totals,
    week,
    deploy,
    /** Экраны без связи и сорванные публикации. */
    alerts: totals.screens - totals.online + deploy.failed,
    /** Бренды, у которых есть ролики в эфире. */
    campaigns: new Set(live.map((v) => v.advertiserId)).size,
    slots: { booked, total: active.length * SLOTS },
    content: {
      total: videos.length,
      live: live.length,
      planned: planned.length,
      next: next ? { name: next.name, date: next.placementDate } : null,
    },
  }
}

export type Overview = ReturnType<typeof networkOverview>

/** Доля в процентах, одна цифра после запятой; null — считать не от чего. */
export const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 1000) / 10 : null

export const formatRate = (value: number | null) =>
  value === null
    ? '—'
    : `${value.toLocaleString('ru-RU', { maximumFractionDigits: 1 })} %`

/** Секунды в «8 ч 42 мин». */
export function formatHours(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const h = Math.floor(minutes / 60)
  return h
    ? `${h.toLocaleString('ru-RU')} ч ${minutes % 60} мин`
    : `${minutes} мин`
}

/** «4 сек назад», «2 ч 16 мин назад». */
export function formatAgo(from: Date | null, now: Date) {
  if (!from) return '—'
  const s = Math.max(0, Math.round((now.getTime() - from.getTime()) / 1000))
  return s < 60 ? `${s} сек назад` : `${formatHours(s)} назад`
}

/**
 * Секунды частей, выровненные до целых минут так, чтобы их сумма дала минуты
 * итога: недостающие минуты получают части с большим остатком.
 */
export function wholeMinutes(seconds: number[]): number[] {
  const total = Math.floor(seconds.reduce((sum, s) => sum + s, 0) / 60)
  const floors = seconds.map((s) => Math.floor(s / 60))
  const missing = total - floors.reduce((sum, m) => sum + m, 0)
  const lucky = seconds
    .map((s, i) => ({ i, rest: s % 60 }))
    .sort((a, b) => b.rest - a.rest)
    .slice(0, missing)
    .map(({ i }) => i)
  return floors.map((m, i) => (m + (lucky.includes(i) ? 1 : 0)) * 60)
}
