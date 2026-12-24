import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isShowcase, uploadErrorText, uploadLimits } from './files'
import {
  categoryLabel,
  formatSeconds,
  isStale,
  mismatched,
  readVideo,
  screensError,
  shortList,
  videoState,
} from './videos'

const id = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const file = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    name: 'spot.mp4',
    pathname: 'videos/spot-abc.mp4',
    size: 1024,
    contentType: 'video/mp4',
    addedAt: '2026-12-24T10:00:00.000Z',
    ...over,
  })

const form = (over: Record<string, string> = {}, screens = [id(1), id(2)]) => {
  const fd = new FormData()
  const fields = {
    name: 'Coca-Cola — New Taste 2027',
    advertiserId: id(9),
    category: 'beverages',
    placementDate: '2026-12-23',
    duration: '15',
    width: '312',
    height: '624',
    file: file(),
    ...over,
  }
  for (const [k, v] of Object.entries(fields)) fd.set(k, v)
  for (const s of screens) fd.append('screenIds', s)
  return fd
}
const errorsOf = (over: Record<string, string>, screens?: string[]) => {
  const read = readVideo(form(over, screens))
  return read.ok ? [] : Object.keys(read.errors)
}

test('ролик: верная форма, повтор экрана не удваивается', () => {
  const read = readVideo(form({}, [id(1), id(2), id(1)]))
  assert.ok(read.ok)
  assert.deepEqual(read.screenIds, [id(1), id(2)])
  assert.equal(read.values.duration, 15)
  assert.equal(read.values.placementDate, '2026-12-23')
  assert.equal(read.values.file.pathname, 'videos/spot-abc.mp4')
  assert.deepEqual([read.values.width, read.values.height], [312, 624])
})

test('ролик: пустая форма называет каждую ошибку', () => {
  const read = readVideo(new FormData())
  assert.ok(!read.ok)
  assert.deepEqual(Object.keys(read.errors).sort(), [
    'advertiserId',
    'category',
    'duration',
    'file',
    'name',
    'placementDate',
    'screenIds',
  ])
})

test('ролик: границы длительности', () => {
  for (const duration of ['', '0', '-1', '15.5', 'abc', '3601']) {
    assert.deepEqual(errorsOf({ duration }), ['duration'], duration)
  }
  for (const duration of ['1', '3600']) {
    assert.deepEqual(errorsOf({ duration }), [], duration)
  }
})

test('ролик: файл чужой папки и мусор не проходят', () => {
  for (const bad of [
    '',
    'не json',
    file({ pathname: 'contracts/scan.pdf' }),
    file({ pathname: 'videos/../contracts/scan.pdf' }),
  ]) {
    assert.deepEqual(errorsOf({ file: bad }), ['file'], bad)
  }
})

test('ролик: мусор вместо экранов, бренда, категории и даты', () => {
  assert.deepEqual(errorsOf({}, ['1; drop table', '']), ['screenIds'])
  assert.deepEqual(errorsOf({ advertiserId: 'cola' }), ['advertiserId'])
  // Имя из прототипа объекта — не категория.
  for (const category of ['', 'Напитки', 'toString']) {
    assert.deepEqual(errorsOf({ category }), ['category'], category)
  }
  assert.deepEqual(errorsOf({ placementDate: '23.12.2026' }), ['placementDate'])
})

test('ролик: размер кадра не прочитался — сохраняем без него', () => {
  for (const over of [
    { width: '', height: '' },
    { width: '1920', height: '' },
    { width: 'NaN', height: '1080' },
  ]) {
    const read = readVideo(form(over))
    assert.ok(read.ok)
    assert.deepEqual([read.values.width, read.values.height], [null, null])
  }
})

test('экраны: отключённый остаётся у своего ролика, но не новый', () => {
  const known = [
    { id: id(1), name: 'Labzak', isActive: true },
    { id: id(2), name: 'Zenit', isActive: false },
  ]
  assert.equal(screensError([id(1)], known), null)
  assert.equal(screensError([id(1), id(2)], known), 'Экран отключён: Zenit')
  assert.equal(screensError([id(1), id(2)], known, [id(2)]), null)
  assert.match(screensError([id(3)], known) ?? '', /не найден/)
})

test('пропорции: другой размер с тем же соотношением подходит', () => {
  const screens = [
    { name: 'Labzak', width: 312, height: 624 },
    { name: 'Sergeli', width: 1920, height: 1080 },
  ]
  const names = (width: number | null, height: number | null) =>
    mismatched({ width, height }, screens).map((s) => s.name)
  assert.deepEqual(names(1080, 2160), ['Sergeli'])
  assert.deepEqual(names(1280, 720), ['Labzak'])
  assert.deepEqual(names(1080, 1080), ['Labzak', 'Sergeli'])
  // Округление сторон кодеком — не повод для предупреждения.
  assert.deepEqual(names(1920, 1088), ['Labzak'])
  assert.deepEqual(names(null, null), [])
})

test('подписи: длительность, короткий список, категория', () => {
  assert.deepEqual([1, 15, 60, 90, 3600].map(formatSeconds), [
    '1 сек',
    '15 сек',
    '1 мин',
    '1 мин 30 сек',
    '60 мин',
  ])
  assert.equal(shortList(['A', 'B', 'C']), 'A, B, C')
  assert.equal(shortList(['A', 'B', 'C', 'D']), 'A, B, C и ещё 1')
  assert.equal(categoryLabel('beverages'), 'Напитки')
  assert.equal(categoryLabel('старая'), 'старая')
})

test('правка: форма, открытая до чужого сохранения, устарела', () => {
  const opened = new Date('2026-12-24T10:00:00.123Z')
  const fd = form({ version: opened.toISOString() })
  assert.equal(isStale(fd, opened), false)
  assert.equal(isStale(fd, new Date('2026-12-24T10:00:00.124Z')), true)
  // Без версии сохранять нельзя: с чем сравнивать, неизвестно.
  assert.equal(isStale(form(), opened), true)
})

test('загрузка: в videos только MP4 и MOV, остальные папки как были', () => {
  const types = (path: string) => uploadLimits(path).allowedContentTypes
  assert.deepEqual(types('videos/a.mp4'), ['video/mp4', 'video/quicktime'])
  assert.deepEqual(types('logos/a.png'), ['image/*'])
  assert.deepEqual(types('facts/a.png'), ['image/*'])
  assert.ok(types('contracts/a.pdf').includes('application/pdf'))
  assert.equal(uploadLimits('logos/a.png').maximumSizeInBytes, 5 * 1024 ** 2)
  assert.equal(uploadLimits('facts/a.png').maximumSizeInBytes, 15 * 1024 ** 2)
  assert.equal(uploadLimits('videos/a.mp4').maximumSizeInBytes, 200 * 1024 ** 2)
  // Витрину видит любой вошедший — роликов там быть не должно.
  assert.equal(isShowcase('videos/a.mp4'), false)
})

test('статус ролика: в эфире, запланирован, нет связи', () => {
  const today = '2026-12-25'
  const video = { placementDate: today, screenIds: [id(1), id(2)] }
  const screens = (...states: ('online' | 'offline' | 'disabled')[]) =>
    states.map((state, i) => ({ id: id(i + 1), state }))
  // Хватает одного экрана на связи; в день размещения ролик уже идёт.
  assert.equal(videoState(video, screens('offline', 'online'), today), 'live')
  assert.equal(
    videoState(video, screens('offline', 'disabled'), today),
    'offline',
  )
  // Чужой экран на связи ролику не помогает.
  assert.equal(
    videoState(video, screens('offline', 'offline', 'online'), today),
    'offline',
  )
  assert.equal(
    videoState(
      { ...video, placementDate: '2026-12-26' },
      screens('online', 'online'),
      today,
    ),
    'planned',
  )
  assert.equal(videoState({ ...video, screenIds: [] }, [], today), 'offline')
})

test('ошибка загрузки: своё сообщение как есть, чужое — понятным текстом', () => {
  const own = new Error('Нет прав на загрузку файлов')
  assert.equal(uploadErrorText(own), own.message)
  for (const err of [
    new Error('Vercel Blob: Failed to retrieve the client token'),
    new TypeError('Failed to fetch'),
    null,
  ]) {
    assert.match(uploadErrorText(err), /^Не удалось загрузить файл/)
  }
})
