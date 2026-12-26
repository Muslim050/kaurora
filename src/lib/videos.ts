import { parseAttachedFile } from './files'
import { dateField, numberField, text } from './forms'
import type { ScreenState } from './screens'

/** Категории роликов. В базе — ключ, поэтому название можно менять. */
export const VIDEO_CATEGORIES = {
  beverages: 'Напитки',
  food: 'Продукты питания',
  restaurants: 'Кафе и рестораны',
  retail: 'Магазины и торговля',
  beauty: 'Красота и здоровье',
  finance: 'Банки и финансы',
  telecom: 'Связь и технологии',
  auto: 'Авто',
  property: 'Недвижимость',
  events: 'События и развлечения',
  education: 'Образование',
  social: 'Социальная реклама',
  other: 'Другое',
} as const

export const isVideoCategory = (v: string) => Object.hasOwn(VIDEO_CATEGORIES, v)

export const categoryLabel = (key: string) =>
  isVideoCategory(key)
    ? VIDEO_CATEGORIES[key as keyof typeof VIDEO_CATEGORIES]
    : key

/** Час: длиннее ролика на экране не бывает, а опечатку поймаем. */
export const MAX_DURATION = 3600

const UUID = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i
export const isUuid = (v: string) => UUID.test(v)

/** Сторона кадра из скрытого поля; не прочиталась — null, ролик не бракуем. */
function frameSide(fd: FormData, key: string) {
  const value = numberField(fd, key, { integer: true, max: 100_000 })
  return value || null
}

/**
 * Форму открыли до чужой правки. Сохранить её нельзя: вернулся бы прежний
 * файл, которого в хранилище уже нет, а рабочий удалился бы.
 */
export const isStale = (fd: FormData, updatedAt: Date) =>
  text(fd, 'version', 40) !== updatedAt.toISOString()

/** Поля ролика из формы — общие для добавления и правки. */
export function readVideo(fd: FormData) {
  const values = {
    name: text(fd, 'name', 200),
    advertiserId: text(fd, 'advertiserId', 36),
    category: text(fd, 'category', 40),
  }
  const placementDate = dateField(fd, 'placementDate')
  const duration = numberField(fd, 'duration', {
    integer: true,
    max: MAX_DURATION,
  })
  const file = parseAttachedFile(fd.get('file'), 'videos')
  const screenIds = [...new Set(fd.getAll('screenIds').map(String))].filter(
    isUuid,
  )
  const width = frameSide(fd, 'width')
  const height = frameSide(fd, 'height')

  const errors: Record<string, string> = {}
  if (!values.name) errors.name = 'Укажите название ролика'
  if (!isUuid(values.advertiserId)) errors.advertiserId = 'Выберите бренд'
  if (!screenIds.length) errors.screenIds = 'Выберите хотя бы один экран'
  if (!isVideoCategory(values.category)) errors.category = 'Выберите категорию'
  if (!placementDate) errors.placementDate = 'Укажите дату размещения'
  if (!duration) {
    errors.duration = `Целое число секунд от 1 до ${MAX_DURATION}`
  }
  if (!file) errors.file = 'Загрузите видео MP4 или MOV'
  if (Object.keys(errors).length || !placementDate || !duration || !file) {
    return { ok: false as const, errors }
  }
  return {
    ok: true as const,
    screenIds,
    values: {
      ...values,
      placementDate,
      duration,
      file,
      // Одна сторона без другой ни о чём не говорит.
      width: width && height ? width : null,
      height: width && height ? height : null,
    },
  }
}

/**
 * Можно ли назначить ролик на эти экраны. Отключённый экран остаётся
 * у ролика, который на нём уже был, но новым его не выбрать.
 */
export function screensError(
  picked: string[],
  known: { id: string; name: string; isActive: boolean }[],
  assigned: string[] = [],
): string | null {
  const byId = new Map(known.map((s) => [s.id, s]))
  if (picked.some((id) => !byId.has(id))) {
    return 'Экран не найден — обновите страницу'
  }
  const off = picked
    .map((id) => byId.get(id)!)
    .filter((s) => !s.isActive && !assigned.includes(s.id))
  return off.length
    ? `Экран отключён: ${off.map((s) => s.name).join(', ')}`
    : null
}

interface Size {
  width: number
  height: number
}

/** Расхождение пропорций до 2 % глазу не видно. */
const RATIO_TOLERANCE = 0.02

/** Экраны, на которых кадр растянется или останутся поля. */
export function mismatched<T extends Size>(
  frame: { width: number | null; height: number | null },
  screens: T[],
): T[] {
  if (!frame.width || !frame.height) return []
  const ratio = frame.width / frame.height
  return screens.filter(
    (s) => Math.abs(s.width / s.height / ratio - 1) > RATIO_TOLERANCE,
  )
}

/** «Labzak, Chirchiq, Sayrab и ещё 2». */
export function shortList(names: string[], max = 3) {
  const rest = names.length - max
  return rest > 0
    ? `${names.slice(0, max).join(', ')} и ещё ${rest}`
    : names.join(', ')
}

/** Секунды: «15 сек», «1 мин 30 сек», «2 мин». */
export function formatSeconds(seconds: number) {
  const min = Math.floor(seconds / 60)
  const sec = seconds % 60
  return [min && `${min} мин`, (sec || !min) && `${sec} сек`]
    .filter(Boolean)
    .join(' ')
}

export type VideoState = 'live' | 'planned' | 'offline'

export const VIDEO_STATE: Record<
  VideoState,
  { label: string; tone: 'success' | 'warning' | 'danger' }
> = {
  live: { label: 'В эфире', tone: 'success' },
  planned: { label: 'Запланирован', tone: 'warning' },
  offline: { label: 'Экраны офлайн', tone: 'danger' },
}

/** Идёт ли ролик: дата наступила и хотя бы один его экран на связи. */
export function videoState(
  video: { placementDate: string; screenIds: string[] },
  screens: { id: string; state: ScreenState }[],
  today: string,
): VideoState {
  if (video.placementDate > today) return 'planned'
  return screens.some(
    (s) => s.state === 'online' && video.screenIds.includes(s.id),
  )
    ? 'live'
    : 'offline'
}
