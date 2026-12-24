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
  // Стартовые пропали со связи сегодня: у них остаются показы за утро.
  const offlineFor = starter ? 7200 + (h % 14400) : (2 + (h % 70)) * 3600
  const secondsAgo = online ? h % 50 : offlineFor
  return { online, lastSeen: new Date(now.getTime() - secondsAgo * 1000) }
}
