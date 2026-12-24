import { analyticsRows, filterRows } from '@/lib/analytics'
import { parseAnalyticsQuery } from '@/lib/analyticsQuery'
import { buildAnalyticsReport } from '@/lib/analyticsReport'
import { getCurrentUser } from '@/lib/auth'
import { loadNetwork } from '@/lib/data/network'
import { formatDay, formatMoment } from '@/lib/dates'
import { isStaffRole } from '@/lib/roles'

/** Аналитика за день в Excel — по тем же фильтрам, что на странице. */
export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return new Response('Нужен вход', { status: 401 })
  if (!isStaffRole(user.role)) {
    return new Response('Нет доступа', { status: 403 })
  }

  const params = new URL(request.url).searchParams
  const { screens, videos, now, today } = await loadNetwork()
  const { date, status, q } = parseAnalyticsQuery(
    (key) => params.get(key) ?? '',
    today,
  )
  const file = await buildAnalyticsReport(
    filterRows(analyticsRows(screens, videos, date, now), { q, status }),
    [
      `День: ${formatDay(date)}`,
      ...(q ? [`Поиск: ${q}`] : []),
      `Сформирован: ${formatMoment(now)} по Ташкенту`,
    ],
  )

  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="report.xlsx"; filename*=UTF-8''${encodeURIComponent(`Аналитика, ${formatDay(date)}.xlsx`)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
