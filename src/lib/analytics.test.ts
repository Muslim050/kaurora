import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  analyticsRows,
  analyticsTotals,
  filterRows,
  formatAgo,
  formatHours,
  networkOverview,
  networkState,
  wholeMinutes,
  periodRows,
  percent,
  type NetScreen,
  type NetVideo,
} from './analytics'

import { parseAnalyticsQuery, periodDates } from './analyticsQuery'
import { axisTicks } from './axis'
import { recentEvents } from './overviewEvents'

const now = new Date('2026-12-24T15:00:00+05:00')
const today = '2026-12-24'
const screen = (n: number, over: Partial<NetScreen> = {}): NetScreen => ({
  id: `s${n}`,
  name: `Экран ${n}`,
  code: `DEV-000${n}`,
  city: 'Ташкент',
  address: '',
  state: 'online',
  lastSeen: new Date(now.getTime() - 4000),
  ...over,
})
const video = (n: number, over: Partial<NetVideo> = {}): NetVideo => ({
  id: `v${n}`,
  name: `Ролик ${n}`,
  advertiserId: 'a1',
  duration: 15,
  placementDate: '2026-12-01',
  screenIds: ['s1', 's2', 's3'],
  ...over,
})
const screens = [
  screen(1),
  screen(2, {
    state: 'offline',
    lastSeen: new Date('2026-12-24T03:00:00+05:00'),
  }),
  screen(3, { state: 'disabled', lastSeen: null }),
]
const videos = [video(1), video(2, { duration: 30 })]

test('аналитика: итоги равны сумме строк, а строка — сумме роликов', () => {
  const rows = analyticsRows(screens, videos, today, now)
  assert.equal(rows.length, 2)
  for (const r of rows) {
    assert.ok(r.plays > 0)
    assert.equal(
      r.plays,
      r.lines.reduce((s, l) => s + l.plays, 0),
    )
    assert.ok(r.adSeconds < r.operating && r.plays <= r.planned)
  }
  const totals = analyticsTotals(rows)
  assert.equal(totals.plays, rows[0].plays + rows[1].plays)
  assert.equal(totals.online, 1)
})

test('аналитика: офлайн считается до обрыва, «сейчас» только на связи', () => {
  const [on, off] = analyticsRows(screens, videos, today, now)
  assert.ok(on.operating <= 15 * 3600 && on.operating > 14 * 3600)
  assert.ok(off.operating <= 3 * 3600)
  assert.ok(on.currentName)
  assert.equal(off.currentName, null)
  const [past] = analyticsRows(screens, videos, '2026-12-23', now)
  assert.equal(past.currentName, null)
  assert.ok(past.operating > on.operating)
})

test('аналитика: до размещения и в будущем показов нет', () => {
  const plays = (date: string, list = videos) =>
    analyticsTotals(analyticsRows(screens, list, date, now)).plays
  assert.equal(plays('2026-11-30'), 0)
  assert.equal(plays('2026-12-25'), 0)
  assert.equal(plays(today, []), 0)
})

test('аналитика: отбор по статусу и словам', () => {
  const rows = analyticsRows(screens, videos, today, now)
  const names = (q: string, status: string) =>
    filterRows(rows, { q, status }).map((r) => r.id)
  assert.deepEqual(names('', 'all'), ['s1', 's2'])
  assert.deepEqual(names('', 'offline'), ['s2'])
  assert.deepEqual(names('dev-0001', 'all'), ['s1'])
  assert.deepEqual(names('dev-0001', 'offline'), [])
})

test('обзор: числа сходятся с аналитикой, ближайший запуск', () => {
  const soon = video(3, { placementDate: '2026-12-30' })
  const o = networkOverview(screens, [...videos, soon], today, now)
  const rows = analyticsRows(screens, [...videos, soon], today, now)
  assert.equal(o.totals.plays, analyticsTotals(rows).plays)
  assert.deepEqual(
    [o.week.length, o.week[0].date, o.week[6].date],
    [7, '2026-12-17', '2026-12-23'],
  )
  assert.deepEqual(o.content, {
    total: 3,
    live: 2,
    planned: 1,
    next: { name: 'Ролик 3', date: '2026-12-30' },
  })
  assert.deepEqual(o.slots, { booked: 4, total: 12 })
  // Назначений 6: по три ролика на двух работающих экранах.
  assert.equal(o.deploy.done + o.deploy.pending + o.deploy.failed, 6)
  assert.equal(o.deploy.done, 3)
})

test('обзор: пустая сеть — нули без NaN', () => {
  const o = networkOverview([], [], today, now)
  assert.equal(o.totals.plays, 0)
  assert.deepEqual(o.slots, { booked: 0, total: 0 })
  assert.equal(percent(0, 0), null)
})

test('подписи времени', () => {
  assert.equal(formatHours(8 * 3600 + 42 * 60 + 59), '8 ч 42 мин')
  assert.equal(formatHours(59), '0 мин')
  assert.equal(formatAgo(new Date(now.getTime() - 4000), now), '4 сек назад')
  assert.equal(formatAgo(null, now), '—')
})

test('период: один день — те же строки, неделя — сумма дней', () => {
  assert.deepEqual(
    periodRows(screens, videos, [today], now),
    analyticsRows(screens, videos, today, now),
  )
  const dates = periodDates('week', today)
  assert.deepEqual(
    [dates.length, dates[0], dates[6]],
    [7, '2026-12-17', '2026-12-23'],
  )
  const week = periodRows(screens, videos, dates, now)
  const daily = dates.map((d) => analyticsRows(screens, videos, d, now))
  for (const [i, row] of week.entries()) {
    const sum = (key: 'plays' | 'operating' | 'adSeconds' | 'planned') =>
      daily.reduce((s, rows) => s + rows[i][key], 0)
    assert.equal(row.plays, sum('plays'))
    assert.equal(row.operating, sum('operating'))
    assert.equal(row.adSeconds, sum('adSeconds'))
    assert.equal(row.planned, sum('planned'))
    // Ролик в разбивке один раз, а не по разу на день.
    assert.equal(row.lines.length, 2)
    assert.equal(
      row.lines.reduce((s, l) => s + l.plays, 0),
      row.plays,
    )
    assert.equal(row.currentName, null)
  }
})

test('период: ролик, вышедший посреди недели, входит в сумму', () => {
  const late = video(4, { placementDate: '2026-12-22' })
  const [row] = periodRows(
    screens,
    [...videos, late],
    periodDates('week', today),
    now,
  )
  assert.ok(row.lines.some((l) => l.videoId === 'v4' && l.plays > 0))
})

test('период в адресе: неверный не роняет страницу', () => {
  const parse = (q: Record<string, string>) =>
    parseAnalyticsQuery((k) => q[k] ?? '', today).dates
  assert.deepEqual(parse({}), [today])
  assert.deepEqual(parse({ period: 'yesterday' }), ['2026-12-23'])
  assert.equal(parse({ period: 'week' }).length, 7)
  assert.deepEqual(parse({ period: 'toString' }), [today])
  assert.deepEqual(parse({ date: '2026-12-20' }), ['2026-12-20'])
  assert.deepEqual(parse({ date: '2027-01-01' }), [today])
})

test('состояние сети и предупреждения', () => {
  assert.equal(networkState(0, 0), 'empty')
  assert.equal(networkState(0, 11), 'down')
  assert.equal(networkState(5, 11), 'partial')
  assert.equal(networkState(6, 12), 'ok')
  const o = networkOverview(screens, videos, today, now)
  assert.equal(o.alerts, 1 + o.deploy.failed)
})

test('активные кампании: бренды с роликами в эфире, без повторов', () => {
  const count = (list: NetVideo[]) =>
    networkOverview(screens, list, today, now).campaigns
  assert.equal(count(videos), 1)
  assert.equal(count([...videos, video(3, { advertiserId: 'a2' })]), 2)
  const later = video(3, { advertiserId: 'a2', placementDate: '2026-12-30' })
  assert.equal(count([...videos, later]), 1)
  // Только на отключённом экране — не в эфире.
  assert.equal(count([video(1, { screenIds: ['s3'] })]), 0)
  // И только на экране без связи — тоже, как в «Контенте».
  assert.equal(count([video(1, { screenIds: ['s2'] })]), 0)
})

test('события: выход в эфир только у наступившей даты', () => {
  const at = new Date('2026-12-24T09:00:00Z')
  const kinds = recentEvents(
    screens,
    [
      { ...video(1, { placementDate: today }), createdAt: at },
      { ...video(2, { placementDate: '2026-12-30' }), createdAt: at },
    ],
    today,
  ).map((e) => {
    // Ролик не выходит раньше, чем его добавили.
    if (e.kind === 'live') assert.deepEqual(e.at, at)
    return `${e.kind}:${e.id}`
  })
  assert.deepEqual(kinds.sort(), [
    'live:v1',
    'offline:s2',
    'video:v1',
    'video:v2',
  ])
})

test('ось графика: от нуля до круглого числа не ниже максимума', () => {
  assert.deepEqual(axisTicks(17_400), [0, 5000, 10_000, 15_000, 20_000])
  assert.deepEqual(axisTicks(4), [0, 1, 2, 3, 4])
  assert.deepEqual(axisTicks(0), [0, 1])
  for (const max of [1, 7, 99, 101, 12_480, 999_999]) {
    const ticks = axisTicks(max)
    assert.ok(ticks[ticks.length - 1] >= max && ticks.length <= 6, String(max))
  }
})

test('минуты роликов складываются в минуты итога', () => {
  // 10:30 + 11:20 + 10:15 = 32:05 — без выравнивания вышло бы 31.
  const parts = [630, 680, 615]
  const minutes = wholeMinutes(parts).map((s) => s / 60)
  assert.deepEqual(minutes, [11, 11, 10])
  assert.deepEqual(wholeMinutes([]), [])
  assert.deepEqual(wholeMinutes([59]), [0])
  assert.deepEqual(wholeMinutes([120, 60]), [120, 60])
})

test('события: выключенный вручную экран — не «без связи»', () => {
  const at = new Date('2026-12-24T09:00:00Z')
  const off = screen(1, { state: 'offline', lastSeen: at, poweredOff: true })
  const [event] = recentEvents([off], [], today)
  assert.deepEqual([event.kind, event.at], ['off', at])
  assert.equal(
    recentEvents([{ ...off, poweredOff: false }], [], today)[0].kind,
    'offline',
  )
})
