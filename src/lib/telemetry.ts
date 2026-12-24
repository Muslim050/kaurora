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

export function demoTelemetry(code: string, now: Date): Telemetry {
  const h = hash(code)
  const online = h % 10 < 7
  const secondsAgo = online ? h % 50 : (2 + (h % 70)) * 3600
  return { online, lastSeen: new Date(now.getTime() - secondsAgo * 1000) }
}
