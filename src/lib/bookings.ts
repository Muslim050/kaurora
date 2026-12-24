import type { BadgeTone } from '@/components/ui/Badge'

/** Статусы брони — в порядке воронки. Меняет только admin. */
export const BOOKING_STATUSES = [
  'sent',
  'received',
  'reviewing',
  'active',
  'completed',
] as const
export type BookingStatus = (typeof BOOKING_STATUSES)[number]

export const BOOKING_STATUS: Record<
  BookingStatus,
  { label: string; tone: BadgeTone; dot: string }
> = {
  sent: { label: 'Отправлен', tone: 'indigo', dot: '#5AA6FF' },
  received: { label: 'Получен', tone: 'muted', dot: '#9DB4C0' },
  reviewing: { label: 'Рассматривается', tone: 'warning', dot: '#FFB020' },
  active: { label: 'Активен', tone: 'success', dot: '#3BF84A' },
  completed: { label: 'Выполнен', tone: 'muted', dot: '#8B929C' },
}

export const isBookingStatus = (v: unknown): v is BookingStatus =>
  BOOKING_STATUSES.includes(v as BookingStatus)
