import { filterRows, periodRows } from '@/lib/analytics'
import { parseAnalyticsQuery } from '@/lib/analyticsQuery'
import { buildAnalyticsReport } from '@/lib/analyticsReport'
import { getCurrentUser } from '@/lib/auth'
import { loadNetwork } from '@/lib/data/network'
import { formatDay, formatMoment, formatPeriod } from '@/lib/dates'
import { isStaffRole } from '@/lib/roles'

/** Аналитика за день или период в Excel — по тем же фильтрам, что на странице. */
export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response('Нужен вход', { status: 401 })
  if (!isStaffRole(user.role)) {
    return new Response('Нет доступа', { status: 403 })
  }

  const params = new URL(request.url).searchParams
  const { screens, videos, now, today } = await loadNetwork()
  const { dates, status, q } = parseAnalyticsQuery(
    (key) => params.get(key) ?? '',
    today,
  )
  const single = dates.length === 1
  const when = single
    ? formatDay(dates[0])
    : formatPeriod(dates[0], dates[dates.length - 1])
  const file = await buildAnalyticsReport(
    filterRows(periodRows(screens, videos, dates, now), { q, status }),
    [
      `${single ? 'День' : 'Период'}: ${when}`,
      ...(q ? [`Поиск: ${q}`] : []),
      `Сформирован: ${formatMoment(now)} по Ташкенту`,
    ],
  )

  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="report.xlsx"; filename*=UTF-8''${encodeURIComponent(`Аналитика, ${when}.xlsx`)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
