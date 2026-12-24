import { isIsoDate } from './week'

/** Фильтры аналитики из адреса — общие для страницы и Excel. */
export function parseAnalyticsQuery(
  get: (key: string) => string,
  today: string,
) {
  const date = get('date')
  return {
    // Завтрашних показов ещё нет — вместо них сегодняшние.
    date: isIsoDate(date) && date <= today ? date : today,
    status: get('status'),
    q: get('q').slice(0, 200),
  }
}
