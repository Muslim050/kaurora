import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  analyticsRows,
  analyticsTotals,
  filterRows,
  formatAgo,
  formatHours,
  networkOverview,
  percent,
  type NetScreen,
  type NetVideo,
} from './analytics'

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
