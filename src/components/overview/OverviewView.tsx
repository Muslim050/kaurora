'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import {
  Activity,
  Bell,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CloudUpload,
  History,
  Image as ImageIcon,
  Layers,
  ListVideo,
  MapPin,
  Megaphone,
  Monitor,
  MonitorCheck,
  MonitorX,
  Power,
  Server,
  SquarePlay,
  type LucideIcon,
} from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { AreaChart } from '@/components/charts/AreaChart'
import { DonutChart } from '@/components/charts/DonutChart'
import { ScreenPins, isLocated } from '@/components/screens/ScreenMap'
import { Badge } from '@/components/ui/Badge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import {
  SLOTS,
  formatRate,
  networkState,
  percent,
  type NetworkState,
  type Overview,
} from '@/lib/analytics'
import type { Period } from '@/lib/analyticsQuery'
import { axisTicks, shortNumber } from '@/lib/axis'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { formatDay, formatMoment } from '@/lib/dates'
import {
  EVENT_KIND,
  type EventKind,
  type NetworkEvent,
} from '@/lib/overviewEvents'

const num = (n: number) => n.toLocaleString('ru-RU')
const ONLINE = 'var(--color-success)'
const OFFLINE = 'var(--color-danger)'

const PLAYS: Record<Period, string> = {
  today: 'Показов сегодня',
  yesterday: 'Показов вчера',
  week: 'Показов за 7 дней',
}

const NETWORK: Record<NetworkState, { label: string; tone: string }> = {
  ok: { label: 'Работает', tone: 'text-success' },
  partial: { label: 'Сбои', tone: 'text-warning' },
  down: { label: 'Экраны офлайн', tone: 'text-danger' },
  empty: { label: 'Экранов нет', tone: 'text-ink-muted' },
}

const EVENT_ICON: Record<EventKind, { icon: LucideIcon; tone: string }> = {
  video: { icon: CloudUpload, tone: 'text-success' },
  live: { icon: Megaphone, tone: 'text-indigo-500' },
  offline: { icon: MonitorX, tone: 'text-danger' },
  off: { icon: Power, tone: 'text-ink-soft' },
}

export function OverviewView({
  data: { totals, week, deploy, alerts, campaigns, slots, content },
  period,
  screens,
  events,
}: {
  data: Overview
  period: Period
  screens: ScreenRow[]
  events: NetworkEvent[]
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const offline = totals.screens - totals.online
  const deployed = deploy.done + deploy.pending + deploy.failed
  const free = slots.total - slots.booked
  const busy = percent(slots.booked, slots.total)
  const network = NETWORK[networkState(totals.online, totals.screens)]
  const labels = week.map((d) => formatDay(d.date).slice(0, 5))
  // Ниже 90 % точку держим на краю шкалы, туда же — день без показов.
  const rates = week.map((d) => Math.max(90, percent(d.plays, d.planned) ?? 90))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Экранов" value={totals.screens} icon={Monitor} />
        <StatCard
          label="Онлайн"
          value={totals.online}
          icon={MonitorCheck}
          tone="success"
          index={1}
        />
        <StatCard
          label="Офлайн"
          value={offline}
          icon={MonitorX}
          tone="danger"
          index={2}
        />
        <StatCard
          label="Активных кампаний"
          value={campaigns}
          note="Бренды с роликами в эфире"
          icon={Layers}
          index={3}
        />
        <StatCard
          label={PLAYS[period]}
          value={num(totals.plays)}
          icon={SquarePlay}
          tone="accent"
          index={4}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel
          title="Доступность экранов"
          icon={Activity}
          link={['/screens', 'К экранам']}
        >
          <div className="flex flex-wrap items-center gap-6">
            <DonutChart
              data={[
                { label: 'Онлайн', value: totals.online, color: ONLINE },
                { label: 'Офлайн', value: offline, color: OFFLINE },
              ]}
              size={168}
              centerValue={formatRate(percent(totals.online, totals.screens))}
              centerLabel="онлайн"
            />
            <div className="min-w-[180px] flex-1">
              <dl>
                <Line label="Онлайн" value={totals.online} color={ONLINE} />
                <Line label="Офлайн" value={offline} color={OFFLINE} />
              </dl>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3">
                <p className="text-xs text-ink-soft">
                  Сеть
                  <span className={cn('block text-sm font-bold', network.tone)}>
                    {network.label}
                  </span>
                </p>
                {alerts > 0 && (
                  <Link
                    href="/screens?status=offline"
                    className="flex items-center gap-2 text-[13px] font-semibold text-danger underline-offset-2 hover:underline focus-ring"
                  >
                    <Bell size={17} aria-hidden="true" />
                    <span>
                      Предупреждений: {alerts}
                      <span className="block text-xs font-normal text-ink-soft">
                        офлайн {offline}, сбоев публикации {deploy.failed}
                      </span>
                    </span>
                    <ChevronRight size={15} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title="Где стоят экраны"
          icon={MapPin}
          link={['/screens/map', 'Карта']}
        >
          <ScreenPins
            rows={screens.filter(isLocated)}
            picked={picked}
            onPick={(id) => setPicked((p) => (p === id ? null : id))}
          />
        </Panel>

        <Panel
          title="Публикация на экраны"
          icon={CloudUpload}
          link={['/content', 'К роликам']}
          className="lg:col-span-2 xl:col-span-1"
        >
          <dl className="grid grid-cols-3 divide-x divide-line">
            <Figure
              label="Доставлено"
              value={deploy.done}
              icon={CircleCheck}
              tone="text-success"
            />
            <Figure
              label="В очереди"
              value={deploy.pending}
              icon={Clock}
              tone="text-warning"
              className="pl-4"
            />
            <Figure
              label="Сбой"
              value={deploy.failed}
              icon={CircleX}
              tone="text-danger"
              className="pl-4"
            />
          </dl>
          <Bar
            parts={[
              [deploy.done, 'bg-success'],
              [deploy.pending, 'bg-warning'],
              [deploy.failed, 'bg-danger'],
            ]}
          />
          <p className="text-[13px] text-ink-soft tnum">
            Назначений: {deployed}, доставлено{' '}
            {formatRate(percent(deploy.done, deployed))}
          </p>
        </Panel>
      </div>

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-[1fr_1.3fr_1fr_1.1fr]">
        <Panel title="Контент и расписание" icon={Layers}>
          <dl className="grid grid-cols-2 divide-x divide-line">
            <Figure
              label="Всего роликов"
              value={content.total}
              icon={ImageIcon}
            />
            <Figure
              label="Запланировано"
              value={content.planned}
              icon={ListVideo}
              className="pl-4"
            />
          </dl>
          <div className="mt-auto flex items-center gap-3 rounded-lg border border-line px-3.5 py-3">
            <CalendarClock
              size={22}
              className="shrink-0 text-ink-soft"
              aria-hidden="true"
            />
            <p className="min-w-0 text-xs text-ink-soft">
              Ближайший запуск
              <span className="block text-sm font-bold text-ink [overflow-wrap:anywhere]">
                {content.next
                  ? `${formatDay(content.next.date)}, ${content.next.name}`
                  : 'Не запланирован'}
              </span>
            </p>
          </div>
        </Panel>

        <Panel
          title="Показы кампаний"
          icon={Megaphone}
          link={['/analytics', 'Аналитика']}
        >
          <p className="text-[13px] text-ink-soft">
            Подтверждённые показы за 7 полных суток
          </p>
          <div aria-hidden="true">
            <AreaChart
              data={week.map((d) => d.plays)}
              labels={labels}
              height={190}
              formatValue={num}
              ticks={axisTicks(Math.max(...week.map((d) => d.plays)))}
              formatTick={shortNumber}
            />
          </div>
          {/* Те же числа для чтения с экрана: график им недоступен. */}
          <ul className="sr-only">
            {week.map((d) => (
              <li key={d.date}>
                {formatDay(d.date)}: {num(d.plays)}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Занятость эфира" icon={Server}>
          <dl className="flex min-h-[72px] overflow-hidden rounded-lg text-center">
            <Share
              label="Занято"
              value={busy}
              className="bg-indigo-500 text-white"
            />
            <Share
              label="Свободно"
              value={percent(free, slots.total)}
              className="bg-ink/15 text-ink"
            />
          </dl>
          <dl className="grid grid-cols-2 divide-x divide-line">
            <Figure
              label="Мест занято"
              value={slots.booked}
              icon={CalendarCheck}
              tone="text-indigo-500"
            />
            <Figure
              label="Мест свободно"
              value={free}
              icon={CalendarPlus}
              className="pl-4"
            />
          </dl>
          <p className="text-[13px] text-ink-muted tnum">
            По {SLOTS} мест на экран
          </p>
        </Panel>

        <Panel title="Подтверждение показов" icon={SquarePlay}>
          <dl className="grid grid-cols-2 divide-x divide-line">
            <Figure
              label="Подтверждено"
              value={formatRate(percent(totals.plays, totals.planned))}
            />
            <Figure
              label={PLAYS[period]}
              value={num(totals.plays)}
              className="pl-4"
            />
          </dl>
          <p className="text-[13px] text-ink-soft">
            Доля подтверждённых по дням
          </p>
          <div aria-hidden="true">
            <AreaChart
              data={rates}
              labels={labels}
              height={130}
              formatValue={formatRate}
              ticks={[90, 95, 100]}
              formatTick={(n) => `${n} %`}
            />
          </div>
          <ul className="sr-only">
            {week.map((d) => (
              <li key={d.date}>
                {formatDay(d.date)}: {formatRate(percent(d.plays, d.planned))}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Последние события" icon={History}>
        {events.length ? (
          <Table className="min-w-0 sm:min-w-[640px]">
            <thead>
              <tr>
                <Th>Событие</Th>
                <Th className="max-sm:hidden">Подробности</Th>
                <Th className="max-sm:hidden">Время</Th>
                <Th>Статус</Th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const { title, status, tone } = EVENT_KIND[e.kind]
                const { icon: Icon, tone: color } = EVENT_ICON[e.kind]
                return (
                  <Tr key={`${e.kind}-${e.id}`}>
                    <Td className="py-3 align-middle">
                      <span className="flex items-center gap-3 font-semibold text-ink">
                        <Icon
                          size={20}
                          className={cn('shrink-0', color)}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          {title}
                          {/* На телефоне подробности и время — под событием. */}
                          <span className="block text-xs font-normal text-ink-soft [overflow-wrap:anywhere] sm:hidden">
                            {e.details}
                            <span className="block text-ink-muted tnum">
                              {formatMoment(e.at)}
                            </span>
                          </span>
                        </span>
                      </span>
                    </Td>
                    <Td className="py-3 align-middle [overflow-wrap:anywhere] max-sm:hidden">
                      {e.details}
                    </Td>
                    <Td className="whitespace-nowrap py-3 align-middle tnum max-sm:hidden">
                      {formatMoment(e.at)}
                    </Td>
                    <Td className="py-3 align-middle">
                      <Badge tone={tone} dot>
                        {status}
                      </Badge>
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
          </Table>
        ) : (
          <p className="rounded-xl border border-line bg-hatch px-6 py-10 text-center text-sm text-ink-muted">
            Событий пока нет.
          </p>
        )}
      </Panel>
    </div>
  )
}

function Panel({
  title,
  icon: Icon,
  link,
  className = '',
  children,
}: {
  title: string
  icon: LucideIcon
  link?: [href: string, label: string]
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        'flex min-w-0 flex-col rounded-xl border border-line bg-surface p-4 sm:p-5',
        className,
      )}
    >
      <div className="mb-4 flex items-center gap-2.5">
        <Icon
          size={20}
          strokeWidth={1.75}
          className="shrink-0 text-ink-soft"
          aria-hidden="true"
        />
        <h2 className="min-w-0 flex-1 font-display text-[16px] font-bold text-ink">
          {title}
        </h2>
        {link && (
          <Link
            href={link[0]}
            className="flex shrink-0 items-center gap-0.5 text-[13px] font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            {link[1]}
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-4">
        {children}
      </div>
    </section>
  )
}

function Line({
  label,
  value,
  color,
}: {
  label: string
  value: number
  color: string
}) {
  return (
    <div className="flex items-center gap-2.5 border-b border-line py-2.5 last:border-b-0">
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ background: color }}
        aria-hidden="true"
      />
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="ml-auto font-display text-lg font-bold text-ink tnum">
        {value}
      </dd>
    </div>
  )
}

function Figure({
  label,
  value,
  icon: Icon,
  tone = 'text-ink-soft',
  className,
}: {
  label: string
  value: ReactNode
  icon?: LucideIcon
  tone?: string
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col-reverse gap-1', className)}>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="flex items-center gap-2 whitespace-nowrap font-display text-[22px] font-bold leading-tight text-ink tnum">
        {Icon && (
          <Icon size={20} className={cn('shrink-0', tone)} aria-hidden="true" />
        )}
        {value}
      </dd>
    </div>
  )
}

/** Доля крупной полосы; узкая не сжимается так, чтобы подпись обрезалась. */
function Share({
  label,
  value,
  className,
}: {
  label: string
  value: number | null
  className: string
}) {
  return (
    <div
      className={cn(
        'flex min-w-[88px] flex-col-reverse justify-center px-2',
        className,
      )}
      style={{ flexGrow: value ?? 1, flexBasis: 0 }}
    >
      <dt className="text-xs font-semibold">{label}</dt>
      <dd className="font-display text-xl font-bold tnum">
        {formatRate(value)}
      </dd>
    </div>
  )
}

/** Полоса из долей; числа рядом подписаны, поэтому диктору она не нужна. */
function Bar({ parts }: { parts: [value: number, tone: string][] }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-4 gap-px overflow-hidden rounded-full bg-ink/8"
    >
      {parts.map(([value, tone]) => (
        <span key={tone} className={tone} style={{ flexGrow: value }} />
      ))}
    </div>
  )
}
