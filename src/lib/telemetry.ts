/*
  ДЕМО-ДАННЫЕ. Связь с экранами даст API облака управления — его пока нет.
  Значения выводятся из ID экрана, поэтому не скачут между обновлениями.
  Всё, что отсюда показано, интерфейс помечает «Демо-данные».
*/

export interface Telemetry {
  online: boolean
  /** Последняя связь с экраном. */
  lastSeen: Date
}

/** Число из строки, одинаковое при каждом вызове (FNV-1a). */
export function hash(value: string) {
  let h = 0x811c9dc5
  for (const ch of value) {
    h = Math.imul(h ^ ch.codePointAt(0)!, 0x01000193)
  }
  // Домешиваем старшие биты: соседние ID иначе дают соседние остатки.
  h ^= h >>> 15
  return h >>> 0
}

/** Стартовые экраны DEV-0001…0011: в макетах первые шесть онлайн. */
const STARTER = /^DEV-00(0[1-9]|1[01])$/

export function demoTelemetry(code: string, now: Date): Telemetry {
  const h = hash(code)
  const starter = STARTER.exec(code)
  const online = starter ? Number(starter[1]) <= 6 : h % 10 < 7
  // Без связи — с одного и того же момента, иначе он бежал бы вместе с часами.
  // Стартовые пропали утром последнего дня, остальные ещё раньше.
  const daysAgo = starter ? 0 : h % 3
  const lastSeen = online
    ? new Date(now.getTime() - (h % 50) * 1000)
    : new Date(lastTimeOf(MORNING + (h % (4 * HOUR)), now) - daysAgo * DAY)
  return { online, lastSeen }
}

const HOUR = 3_600_000
const DAY = 24 * HOUR
/** Семь утра по Ташкенту (UTC+5) — от полуночи UTC. */
const MORNING = 2 * HOUR

/** Когда это время суток было в последний раз. */
function lastTimeOf(time: number, now: Date) {
  const at = Math.floor(now.getTime() / DAY) * DAY + time
  return at <= now.getTime() ? at : at - DAY
}
