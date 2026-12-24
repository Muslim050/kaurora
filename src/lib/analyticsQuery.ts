import { addDays, isIsoDate } from './week'

/** Периоды «Обзора». «7 дней» — полные сутки: сегодняшние ещё идут. */
export const PERIODS = {
  today: 'Сегодня',
  yesterday: 'Вчера',
  week: '7 дней',
} as const
export type Period = keyof typeof PERIODS

export const isPeriod = (value: unknown): value is Period =>
  typeof value === 'string' && Object.hasOwn(PERIODS, value)

export const periodDates = (period: Period, today: string): string[] =>
  period === 'week'
    ? Array.from({ length: 7 }, (_, i) => addDays(today, i - 7))
    : [period === 'today' ? today : addDays(today, -1)]

/** Фильтры аналитики из адреса — общие для страницы и Excel. */
export function parseAnalyticsQuery(
  get: (key: string) => string,
  today: string,
) {
  const raw = get('date')
  // Завтрашних показов ещё нет — вместо них сегодняшние.
  const date = isIsoDate(raw) && raw <= today ? raw : today
  const period = get('period')
  return {
    date,
    /** Дни отчёта: период «Обзора», а без него — один выбранный день. */
    dates: isPeriod(period) ? periodDates(period, today) : [date],
    status: get('status'),
    q: get('q').slice(0, 200),
  }
}
