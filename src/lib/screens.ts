import { text } from './forms'

/** Состояние экрана в списке: отключённый не считаем ни онлайн, ни офлайн. */
export const SCREEN_STATES = ['online', 'offline', 'disabled'] as const
export type ScreenState = (typeof SCREEN_STATES)[number]

export const SCREEN_STATE: Record<
  ScreenState,
  { label: string; tone: 'success' | 'danger' | 'muted' }
> = {
  online: { label: 'Онлайн', tone: 'success' },
  offline: { label: 'Офлайн', tone: 'danger' },
  disabled: { label: 'Отключён', tone: 'muted' },
}

const MAX_SIDE = 20_000
const SIDE_HINT = 'Целое число от 1 до 20 000'
const CODE = /^[A-Z0-9][A-Z0-9._-]{1,39}$/
// Дробная часть обязательна: «41,31» — одно число с запятой, а не два.
const PAIR = /^(-?\d{1,3}\.\d+)[\s,;]+(-?\d{1,3}\.\d+)$/

/** «41.3111, 69.2797» — как копируют из карт. Пусто — null, неверно — false. */
export function parseCoordinates(
  raw: string,
): { lat: number; lng: number } | null | false {
  const value = raw.trim()
  if (!value) return null
  const pair = PAIR.exec(value)
  if (!pair) return false
  // Шесть знаков — около 10 см: точнее экран не поставить.
  const [lat, lng] = [pair[1], pair[2]].map((v) => Number((+v).toFixed(6)))
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return false
  return { lat, lng }
}

/** Обратная запись для поля формы: «41.0», а не «41» — иначе её не разобрать. */
export const formatCoordinates = (s: {
  lat: number | null
  lng: number | null
}) =>
  s.lat === null || s.lng === null
    ? ''
    : [s.lat, s.lng]
        .map((v) => v.toFixed(6).replace(/(\.\d+?)0+$/, '$1'))
        .join(', ')

function side(fd: FormData, key: string) {
  const raw = text(fd, key, 10)
  const value = Number(raw)
  return /^\d+$/.test(raw) && value > 0 && value <= MAX_SIDE ? value : false
}

/** Поля экрана из формы — общие для добавления и правки. */
export function readScreen(fd: FormData) {
  const values = {
    name: text(fd, 'name', 120),
    // Регистр в ID не важен: иначе один экран завели бы дважды.
    code: text(fd, 'code', 60).toUpperCase(),
    city: text(fd, 'city', 80).replace(/\s+/g, ' '),
    address: text(fd, 'address', 300),
    firmware: text(fd, 'firmware', 40),
  }
  const width = side(fd, 'width')
  const height = side(fd, 'height')
  const place = parseCoordinates(text(fd, 'coordinates', 80))

  const errors: Record<string, string> = {}
  if (!values.name) errors.name = 'Укажите название экрана'
  if (!values.code) errors.code = 'Укажите ID устройства'
  else if (!CODE.test(values.code)) {
    errors.code =
      'От 2 до 40 знаков: латинские буквы и цифры, внутри можно . _ -'
  }
  if (width === false) errors.width = SIDE_HINT
  if (height === false) errors.height = SIDE_HINT
  if (place === false) {
    errors.coordinates = 'Широта и долгота через запятую: 41.3111, 69.2797'
  }
  if (
    Object.keys(errors).length ||
    width === false ||
    height === false ||
    place === false
  ) {
    return { ok: false as const, errors }
  }
  return {
    ok: true as const,
    values: {
      ...values,
      width,
      height,
      lat: place?.lat ?? null,
      lng: place?.lng ?? null,
    },
  }
}

/** «ташкент» и «Ташкент» — один город: регистр при вводе не важен. */
export const sameCity = (a: string, b: string) =>
  a.toLocaleLowerCase('ru') === b.toLocaleLowerCase('ru')

/** Города для фильтра и подсказок: по одному, лучше с заглавной буквы. */
export function cityOptions(rows: { city: string }[]) {
  const byKey = new Map<string, string>()
  for (const { city } of rows) {
    if (!city) continue
    const key = city.toLocaleLowerCase('ru')
    const known = byKey.get(key)
    // Сплошь строчное написание уступает любому другому.
    if (!known || known === key) byKey.set(key, city)
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b, 'ru'))
}

/** Итоги над списком. Доступность — доля онлайн среди включённых. */
export function screenTotals(rows: { state: ScreenState }[]) {
  const online = rows.filter((r) => r.state === 'online').length
  const offline = rows.filter((r) => r.state === 'offline').length
  const total = online + offline
  return {
    total,
    online,
    offline,
    disabled: rows.length - total,
    /** null — включённых экранов нет, считать не от чего. */
    rate: total ? Math.round((online / total) * 1000) / 10 : null,
  }
}

/**
 * Точки схемы в процентах от её размера. Масштаб по обеим осям один, поэтому
 * расстояния не искажены; долгота сжата по широте, как на обычной карте.
 */
export function projectPoints<T extends { lat: number; lng: number }>(
  points: T[],
  /** Ширина схемы, делённая на высоту. */
  aspect: number,
): (T & { x: number; y: number })[] {
  if (!points.length) return []
  const range = (values: number[]) => {
    const [min, max] = [Math.min(...values), Math.max(...values)]
    return { mid: (min + max) / 2, span: max - min }
  }
  const lat = range(points.map((p) => p.lat))
  const lng = range(points.map((p) => p.lng))
  const squeeze = Math.cos((lat.mid * Math.PI) / 180)
  // Высота схемы в градусах широты; один экран или все рядом — не ближе ~1 км.
  const span = Math.max(lat.span, (lng.span * squeeze) / aspect, 0.01)
  // По 10 % с каждой стороны: метки у края не обрезаются.
  const scale = 80 / span
  return points.map((p) => ({
    ...p,
    x: 50 + ((p.lng - lng.mid) * squeeze * scale) / aspect,
    y: 50 - (p.lat - lat.mid) * scale,
  }))
}

/** Отметить или снять разом: остальные отметки не трогаем. */
export const markAll = (marked: string[], ids: string[], on: boolean) =>
  on
    ? [...new Set([...marked, ...ids])]
    : marked.filter((id) => !ids.includes(id))

/** Положение общего переключателя: включён, если включены все выбранные. */
export const allOn = (rows: { state: ScreenState }[]) =>
  rows.length > 0 && rows.every((r) => r.state === 'online')
