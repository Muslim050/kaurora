import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  cityOptions,
  formatCoordinates,
  allOn,
  markAll,
  parseCoordinates,
  projectPoints,
  readScreen,
  sameCity,
  screenTotals,
} from './screens'
import { demoTelemetry, screenLink, toSwitch } from './telemetry'

const form = (over: Record<string, string> = {}) => {
  const fd = new FormData()
  const fields = {
    name: 'Labzak',
    code: 'DEV-0001',
    city: 'Ташкент',
    width: '312',
    height: '624',
    ...over,
  }
  for (const [k, v] of Object.entries(fields)) fd.set(k, v)
  return fd
}
const errorsOf = (over: Record<string, string>) => {
  const read = readScreen(form(over))
  return read.ok ? [] : Object.keys(read.errors)
}

test('экран: верная форма, ID в верхнем регистре, без координат', () => {
  const read = readScreen(form({ code: ' dev-0001 ', city: 'Ташкент  город' }))
  assert.ok(read.ok)
  assert.equal(read.values.code, 'DEV-0001')
  assert.equal(read.values.city, 'Ташкент город')
  assert.deepEqual([read.values.lat, read.values.lng], [null, null])
})

test('экран: пустые обязательные поля называют каждую ошибку', () => {
  assert.deepEqual(errorsOf({ name: ' ', code: '', width: '', height: '' }), [
    'name',
    'code',
    'width',
    'height',
  ])
})

test('экран: границы разрешения', () => {
  for (const width of ['0', '-5', '312.5', '3e2', '20001', 'abc']) {
    assert.deepEqual(errorsOf({ width }), ['width'], width)
  }
  for (const width of ['1', '20000']) {
    assert.deepEqual(errorsOf({ width }), [], width)
  }
})

test('экран: ID с кириллицей или пробелом не проходит', () => {
  for (const code of ['ДЕВ-1', 'DEV 1', 'A', '-DEV']) {
    assert.deepEqual(errorsOf({ code }), ['code'], code)
  }
})

test('координаты: пара из карт, пусто и неверные записи', () => {
  assert.deepEqual(parseCoordinates('41.3111, 69.2797'), {
    lat: 41.3111,
    lng: 69.2797,
  })
  assert.deepEqual(parseCoordinates('41.3 69.2'), { lat: 41.3, lng: 69.2 })
  assert.equal(parseCoordinates('  '), null)
  for (const bad of ['41,31', '41.3', '91.0, 69.2', '41.3, 181.0', 'центр']) {
    assert.equal(parseCoordinates(bad), false, bad)
  }
})

test('координаты: форма отдаёт пару на свои места или ошибку у поля', () => {
  const read = readScreen(form({ coordinates: '41.3111, 69.2797' }))
  assert.ok(read.ok)
  assert.deepEqual([read.values.lat, read.values.lng], [41.3111, 69.2797])
  assert.deepEqual(errorsOf({ coordinates: '41,31' }), ['coordinates'])
})

test('координаты: показанное в форме правки разбирается обратно', () => {
  for (const raw of [
    '41.0, 69.0',
    '41.50, 69.0',
    '0.0000001, 0.0',
    '-41.311081, 69.240562',
    '41.31108123456, 69.24',
  ]) {
    const first = parseCoordinates(raw)
    assert.ok(first, raw)
    assert.deepEqual(parseCoordinates(formatCoordinates(first)), first, raw)
  }
  assert.equal(formatCoordinates({ lat: null, lng: null }), '')
})

test('экран: границы длины ID', () => {
  for (const [length, errors] of [
    [2, []],
    [40, []],
    [41, ['code']],
  ] as const) {
    assert.deepEqual(errorsOf({ code: 'A'.repeat(length) }), errors)
  }
})

test('города: регистр не раздваивает город, пустой не попадает', () => {
  const of = (...cities: string[]) =>
    cityOptions(cities.map((city) => ({ city })))
  assert.deepEqual(of('ташкент', 'Ташкент', '', 'Чирчик'), [
    'Ташкент',
    'Чирчик',
  ])
  assert.deepEqual(of('Ташкент', 'ташкент'), ['Ташкент'])
  assert.deepEqual(of('ташкент'), ['ташкент'])
  assert.ok(sameCity('ташкент', 'Ташкент'))
  assert.ok(!sameCity('Ташкент', 'Чирчик'))
})

test('итоги: отключённые не портят доступность', () => {
  const rows = (['online', 'online', 'offline', 'disabled'] as const).map(
    (state) => ({ state }),
  )
  assert.deepEqual(screenTotals(rows), {
    total: 3,
    online: 2,
    offline: 1,
    disabled: 1,
    rate: 66.7,
  })
  assert.equal(screenTotals([]).rate, null)
  assert.equal(screenTotals([{ state: 'disabled' }]).rate, null)
})

test('схема: север сверху, восток справа, всё внутри полей', () => {
  const [north, east] = projectPoints(
    [
      { lat: 41.4, lng: 69.2 },
      { lat: 41.2, lng: 69.6 },
    ],
    1.6,
  )
  assert.ok(north.y < east.y)
  assert.ok(north.x < east.x)
  for (const v of [north.x, north.y, east.x, east.y]) {
    assert.ok(v >= 9.99 && v <= 90.01, String(v))
  }
})

test('схема: один экран и два в одной точке — в центре, без NaN', () => {
  const at = { lat: 41.3, lng: 69.2 }
  assert.deepEqual(projectPoints([], 1.6), [])
  for (const p of [
    ...projectPoints([at], 1.6),
    ...projectPoints([at, at], 1),
  ]) {
    assert.deepEqual([p.x, p.y], [50, 50])
  }
})

test('демо-связь: постоянна для ID и не в будущем', () => {
  const now = new Date('2026-12-24T10:00:00Z')
  const codes = Array.from({ length: 11 }, (_, i) => `DEV-${1000 + i}`)
  const all = codes.map((c) => demoTelemetry(c, now))
  assert.deepEqual(
    all,
    codes.map((c) => demoTelemetry(c, now)),
  )
  assert.ok(all.every((t) => t.lastSeen <= now))
  assert.ok(all.some((t) => t.online) && all.some((t) => !t.online))
})

test('демо-связь: 11 экранов макета — первые шесть онлайн', () => {
  const now = new Date('2026-12-24T10:00:00Z')
  const online = Array.from({ length: 11 }, (_, i) =>
    demoTelemetry(`DEV-${String(i + 1).padStart(4, '0')}`, now),
  ).map((t) => t.online)
  assert.deepEqual(online, [...Array(6).fill(true), ...Array(5).fill(false)])
})

test('отметить все: только найденные, прежние отметки остаются', () => {
  assert.deepEqual(markAll(['x'], ['a', 'b'], true), ['x', 'a', 'b'])
  // Уже отмеченный не задваивается.
  assert.deepEqual(markAll(['a'], ['a', 'b'], true), ['a', 'b'])
  assert.deepEqual(markAll(['x', 'a', 'b'], ['a', 'b'], false), ['x'])
  assert.deepEqual(markAll(['x'], [], true), ['x'])
})

test('демо-связь: обрыв не сдвигается от обновления к обновлению', () => {
  const at = (time: string) =>
    demoTelemetry('DEV-0008', new Date(`2026-12-24T${time}+05:00`)).lastSeen
  assert.deepEqual(at('14:00:00'), at('18:30:00'))
  assert.ok(at('00:30:00') < new Date('2026-12-24T00:00:00+05:00'))
})

test('питание: не переключали — прежняя демо-связь, 6 и 5', () => {
  const now = new Date('2026-12-24T10:00:00Z')
  const codes = Array.from(
    { length: 11 },
    (_, i) => `DEV-${String(i + 1).padStart(4, '0')}`,
  )
  const links = codes.map((c) => screenLink(c, { on: null, at: null }, now))
  assert.deepEqual(
    links,
    codes.map((c) => demoTelemetry(c, now)),
  )
  assert.equal(links.filter((l) => l.online).length, 6)
})

test('питание: переключатель важнее демо-связи', () => {
  const at = new Date('2026-12-24T09:00:00Z')
  const now = new Date('2026-12-24T10:00:00Z')
  // DEV-0001 по демо онлайн, DEV-0007 — офлайн.
  const off = screenLink('DEV-0001', { on: false, at }, now)
  assert.deepEqual(off, { online: false, lastSeen: at })
  const later = new Date('2026-12-25T10:00:00Z')
  // Время выключения не бежит вместе с часами.
  assert.deepEqual(screenLink('DEV-0001', { on: false, at }, later), off)

  const on = screenLink('DEV-0007', { on: true, at }, now)
  assert.equal(on.online, true)
  assert.ok(on.lastSeen <= now && now.getTime() - on.lastSeen.getTime() < 60e3)
  // Только что включили — связь не раньше самого включения.
  assert.deepEqual(screenLink('DEV-0007', { on: true, at }, at).lastSeen, at)
})

test('общий переключатель включён, только когда включены все выбранные', () => {
  const rows = (...states: ('online' | 'offline')[]) =>
    states.map((state) => ({ state }))
  assert.equal(allOn(rows('online', 'online')), true)
  assert.equal(allOn(rows('online', 'offline')), false)
  assert.equal(allOn(rows('offline')), false)
  assert.equal(allOn([]), false)
})

test('питание: уже стоящие в нужном положении не переключаются', () => {
  const now = new Date('2026-12-24T10:00:00Z')
  const row = (code: string, powerOn: boolean | null) => ({
    code,
    powerOn,
    powerAt: powerOn === null ? null : now,
  })
  // По демо 0001 онлайн, 0007 офлайн; 0002 выключили, 0008 включили.
  const rows = [
    row('DEV-0001', null),
    row('DEV-0002', false),
    row('DEV-0007', null),
    row('DEV-0008', true),
  ]
  const codes = (on: boolean) => toSwitch(rows, on, now).map((s) => s.code)
  assert.deepEqual(codes(false), ['DEV-0001', 'DEV-0008'])
  assert.deepEqual(codes(true), ['DEV-0002', 'DEV-0007'])
})
