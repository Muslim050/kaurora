'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Clapperboard, Monitor, PlayCircle, Wifi, WifiOff } from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { AreaChart } from '@/components/charts/AreaChart'
import { DonutChart } from '@/components/charts/DonutChart'
import { ScreenPins, isLocated } from '@/components/screens/ScreenMap'
import { Badge } from '@/components/ui/Badge'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import { SLOTS, formatRate, percent, type Overview } from '@/lib/analytics'
import type { ScreenRow } from '@/lib/data/screens'
import { formatDay, formatMoment } from '@/lib/dates'
import type { NetworkEvent } from '@/lib/overviewEvents'

const num = (n: number) => n.toLocaleString('ru-RU')
const ONLINE = 'var(--color-success)'
const OFFLINE = 'var(--color-danger)'

export function OverviewView({
  data: { totals, week, deploy, slots, content },
  screens,
  events,
}: {
  data: Overview
  screens: ScreenRow[]
  events: NetworkEvent[]
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const offline = totals.screens - totals.online
  const deployed = deploy.done + deploy.pending + deploy.failed
  const weekPlays = week.reduce((sum, d) => sum + d.plays, 0)
  const weekPlanned = week.reduce((sum, d) => sum + d.planned, 0)
  const busy = percent(slots.booked, slots.total)

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 2xl:grid-cols-5">
        <StatCard label="Экранов" value={totals.screens} icon={Monitor} />
        <StatCard
          label="Онлайн"
          value={totals.online}
          icon={Wifi}
          tone="success"
          index={1}
        />
        <StatCard
          label="Офлайн"
          value={offline}
          icon={WifiOff}
          tone="danger"
          index={2}
        />
        <StatCard
          label="Роликов в эфире"
          value={content.live}
          icon={Clapperboard}
          index={3}
        />
        <StatCard
          label="Показов сегодня"
          value={num(totals.plays)}
          icon={PlayCircle}
          tone="accent"
          index={4}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Доступность" link={['/screens', 'К экранам']}>
          <div className="flex flex-wrap items-center gap-6">
            <DonutChart
              data={[
                { label: 'Онлайн', value: totals.online, color: ONLINE },
                { label: 'Офлайн', value: offline, color: OFFLINE },
              ]}
              size={160}
              centerValue={formatRate(percent(totals.online, totals.screens))}
              centerLabel="онлайн"
            />
            <dl className="min-w-[120px] flex-1">
              <Line label="Онлайн" value={totals.online} color={ONLINE} />
              <Line label="Офлайн" value={offline} color={OFFLINE} />
            </dl>
          </div>
        </Panel>

        <Panel title="Где стоят экраны" link={['/screens/map', 'Карта']}>
          <ScreenPins
            rows={screens.filter(isLocated)}
            picked={picked}
            onPick={(id) => setPicked((p) => (p === id ? null : id))}
          />
        </Panel>

        <Panel title="Публикация на экраны" link={['/content', 'К роликам']}>
          <dl className="grid grid-cols-3 gap-3">
            <Figure label="Доставлено" value={deploy.done} />
            <Figure label="В очереди" value={deploy.pending} />
            <Figure label="Сбой" value={deploy.failed} />
          </dl>
          <Bar
            parts={[
              [deploy.done, 'bg-success'],
              [deploy.pending, 'bg-warning'],
              [deploy.failed, 'bg-danger'],
            ]}
          />
          <p className="text-[13px] text-ink-muted tnum">
            Назначений: {deployed}, доставлено{' '}
            {formatRate(percent(deploy.done, deployed))}
          </p>
        </Panel>

        <Panel
          title="Показы за 7 полных суток"
          link={['/analytics', 'Аналитика']}
          className="lg:col-span-2"
        >
          <p className="font-display text-[26px] font-bold leading-none text-ink tnum">
            {num(weekPlays)}
          </p>
          <div aria-hidden="true">
            <AreaChart
              data={week.map((d) => d.plays)}
              labels={week.map((d) => formatDay(d.date).slice(0, 5))}
              height={200}
              formatValue={num}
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
          <p className="text-[13px] text-ink-muted tnum">
            Подтверждено {formatRate(percent(weekPlays, weekPlanned))} от плана
          </p>
        </Panel>

        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:grid-cols-1">
          <Panel title="Контент" link={['/content', 'К роликам']}>
            <dl className="grid grid-cols-2 gap-3">
              <Figure label="Всего роликов" value={content.total} />
              <Figure label="В эфире" value={content.live} />
            </dl>
            <p className="text-[13px] text-ink-muted [overflow-wrap:anywhere]">
              {content.next
                ? `Ближайший запуск ${formatDay(content.next.date)}: ${content.next.name}`
                : 'Новых запусков не запланировано'}
            </p>
          </Panel>
          <Panel title="Занятость эфира">
            <dl className="grid grid-cols-2 gap-3">
              <Figure label="Занято" value={formatRate(busy)} />
              <Figure
                label="Свободно мест"
                value={slots.total - slots.booked}
              />
            </dl>
            <Bar
              parts={[
                [slots.booked, 'bg-indigo-500'],
                [slots.total - slots.booked, 'bg-ink/25'],
              ]}
            />
            <p className="text-[13px] text-ink-muted tnum">
              Мест: {slots.total}, по {SLOTS} на экран
            </p>
          </Panel>
        </div>
      </div>

      <section>
        <h2 className="mb-3 font-display text-[17px] font-bold text-ink">
          Последние события
        </h2>
        {events.length ? (
          <Table>
            <thead>
              <tr>
                <Th>Событие</Th>
                <Th>Подробности</Th>
                <Th>Время</Th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <Tr key={`${e.kind}-${e.id}`}>
                  <Td>
                    <Badge
                      tone={e.kind === 'offline' ? 'danger' : 'success'}
                      dot
                    >
                      {e.title}
                    </Badge>
                  </Td>
                  <Td className="[overflow-wrap:anywhere]">{e.details}</Td>
                  <Td className="whitespace-nowrap tnum">
                    {formatMoment(e.at)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="rounded-xl border border-line bg-hatch px-6 py-10 text-center text-sm text-ink-muted">
            Событий пока нет.
          </p>
        )}
      </section>
    </div>
  )
}

function Panel({
  title,
  link,
  className = '',
  children,
}: {
  title: string
  link?: [href: string, label: string]
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={`flex min-w-0 flex-col rounded-xl border border-line bg-surface ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="font-display text-[15px] font-bold text-ink">{title}</h2>
        {link && (
          <Link
            href={link[0]}
            className="shrink-0 text-[13px] font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            {link[1]}
          </Link>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-center gap-4 p-4">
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

function Figure({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col-reverse">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="font-display text-[22px] font-bold text-ink tnum">
        {value}
      </dd>
    </div>
  )
}

/** Полоса из долей; числа рядом подписаны, поэтому диктору она не нужна. */
function Bar({ parts }: { parts: [value: number, tone: string][] }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-3 gap-px overflow-hidden rounded-full bg-ink/8"
    >
      {parts.map(([value, tone]) => (
        <span key={tone} className={tone} style={{ flexGrow: value }} />
      ))}
    </div>
  )
}
