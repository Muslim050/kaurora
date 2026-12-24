'use client'

import { Fragment, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Activity,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronsUpDown,
  Clock,
  Download,
  Monitor,
  MonitorCheck,
  Play,
  SquarePlay,
  type LucideIcon,
} from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { ListSearch } from '@/components/advertisers/ListSearch'
import { linkButton } from '@/components/errors/ErrorScreen'
import { Pager } from '@/components/orders/Pager'
import { ALL } from '@/components/screens/CityFilter'
import { StateBadge } from '@/components/screens/parts'
import { DatePicker } from '@/components/ui/DatePicker'
import { SelectField } from '@/components/ui/SelectField'
import { Table, Td, Th, Tr } from '@/components/ui/Table'
import {
  analyticsTotals,
  filterRows,
  formatAgo,
  formatHours,
  wholeMinutes,
  type AnalyticsRow,
} from '@/lib/analytics'
import { cn } from '@/lib/cn'
import { paginate } from '@/lib/paginate'
import type { AttachedFile } from '@/lib/files'
import { SCREEN_STATE } from '@/lib/screens'
import { formatSeconds } from '@/lib/videos'
import { AnalyticsHeader } from './AnalyticsHeader'
import { NowPlaying } from './NowPlaying'

const cell = 'py-3 align-middle'
/** Вложенной таблице на телефоне нужны узкие поля: она входит целиком. */
const small = 'px-2.5 sm:px-4'
const num = (n: number) => n.toLocaleString('ru-RU')

const COLUMNS = {
  name: 'Экран',
  state: 'Статус',
  plays: 'Показы',
  adSeconds: 'Время рекламы',
  operating: 'Время работы',
  currentName: 'Сейчас на экране',
  lastSeen: 'Последняя связь',
} as const
type SortKey = keyof typeof COLUMNS

/** Числа и время сначала удобнее видеть большие, слова — по алфавиту. */
const BIG_FIRST: SortKey[] = ['plays', 'adSeconds', 'operating', 'lastSeen']

function compare(a: AnalyticsRow, b: AnalyticsRow, key: SortKey) {
  const value = (r: AnalyticsRow) =>
    key === 'state' ? SCREEN_STATE[r.state].label : r[key]
  const [x, y] = [value(a), value(b)]
  if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1
  return typeof x === 'string'
    ? x.localeCompare(String(y), 'ru')
    : Number(x) - Number(y)
}

interface VideoFile {
  id: string
  name: string
  duration: number
  file: AttachedFile
}

export function AnalyticsView({
  rows,
  files,
  date,
  today,
  now,
}: {
  rows: AnalyticsRow[]
  files: VideoFile[]
  date: string
  today: string
  /** Момент, на который посчитаны строки. */
  now: Date
}) {
  const router = useRouter()
  const [loading, startLoading] = useTransition()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(ALL)
  const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({
    key: 'plays',
    desc: true,
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [openId, setOpenId] = useState<string | null>(null)

  const found = filterRows(rows, { q: query, status })
  const sorted = [...found].sort(
    (a, b) =>
      compare(a, b, sort.key) * (sort.desc ? -1 : 1) ||
      a.name.localeCompare(b.name, 'ru'),
  )
  const shown = paginate(sorted, page, pageSize)
  // Итоги — из тех же строк, что в таблице.
  const totals = analyticsTotals(found)
  const report = new URLSearchParams({ date, status, q: query.trim() })

  return (
    <>
      <AnalyticsHeader>
        <div className="w-52">
          <DatePicker
            name="date"
            value={date}
            max={today}
            onChange={(next) =>
              startLoading(() =>
                router.replace(`/analytics?date=${next}`, { scroll: false }),
              )
            }
          />
        </div>
        {/* Обычная ссылка: файл скачивается с теми же фильтрами. */}
        <a
          href={`/api/analytics/export?${report}`}
          download
          title="Скачать отчёт по этим фильтрам"
          className={linkButton(true)}
        >
          <Download size={17} aria-hidden="true" />
          Скачать отчёт
        </a>
      </AnalyticsHeader>
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Экранов" value={totals.screens} icon={Monitor} />
        <StatCard
          label="Онлайн"
          value={totals.online}
          icon={MonitorCheck}
          tone="success"
          index={1}
        />
        <StatCard
          label="Показов"
          value={num(totals.plays)}
          icon={SquarePlay}
          tone="accent"
          index={2}
        />
        <StatCard
          label="Время работы"
          value={formatHours(totals.operating)}
          icon={Clock}
          tone="accent"
          index={3}
        />
      </div>

      <ListSearch
        value={query}
        onChange={(next) => {
          setQuery(next)
          setPage(1)
        }}
        placeholder="Название, ID или адрес экрана"
        found={found.length}
        total={rows.length}
        filtered={status !== ALL}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
          setPage(1)
        }}
      >
        <div className="w-full sm:w-60">
          <SelectField
            name="statusFilter"
            label="Статус"
            value={status}
            onChange={(next) => {
              setStatus(next)
              setPage(1)
            }}
            options={[
              { value: ALL, label: 'Все статусы' },
              { value: 'online', label: SCREEN_STATE.online.label },
              { value: 'offline', label: SCREEN_STATE.offline.label },
            ]}
          />
        </div>
      </ListSearch>

      {sorted.length > 0 ? (
        <div
          aria-busy={loading}
          className={cn('transition-opacity', loading && 'opacity-50')}
        >
          <Table className="min-w-[980px]">
            <thead>
              <tr>
                {(Object.keys(COLUMNS) as SortKey[]).map((key) => {
                  const on = sort.key === key
                  const Icon = !on
                    ? ChevronsUpDown
                    : sort.desc
                      ? ArrowDown
                      : ArrowUp
                  return (
                    <Th
                      key={key}
                      aria-sort={
                        on ? (sort.desc ? 'descending' : 'ascending') : 'none'
                      }
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSort((s) => ({
                            key,
                            desc:
                              s.key === key ? !s.desc : BIG_FIRST.includes(key),
                          }))
                          setPage(1)
                        }}
                        className={cn(
                          'inline-flex items-center gap-1.5 whitespace-nowrap focus-ring hover:text-indigo-600',
                          on && 'text-indigo-600',
                        )}
                      >
                        {COLUMNS[key]}
                        <Icon size={13} aria-hidden="true" />
                      </button>
                    </Th>
                  )
                })}
                <Th className="w-px">
                  <span className="sr-only">Подробности</span>
                </Th>
              </tr>
            </thead>
            <tbody>
              {shown.rows.map((r) => {
                const open = r.id === openId
                const toggle = () => setOpenId(open ? null : r.id)
                return (
                  <Fragment key={r.id}>
                    <Tr
                      onClick={toggle}
                      className={cn(
                        'cursor-pointer',
                        open &&
                          'bg-ink/[0.05] shadow-[inset_4px_0_0_var(--color-indigo-500)] [&>td]:border-b-0',
                      )}
                    >
                      <Td className={`${cell} min-w-[230px]`}>
                        <span className="flex items-center gap-3">
                          <Monitor
                            size={24}
                            strokeWidth={1.75}
                            className="shrink-0 text-ink"
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block font-semibold leading-tight text-ink [overflow-wrap:anywhere]">
                              {r.name}
                            </span>
                            <span className="text-xs text-ink-muted">
                              {r.place || r.code}
                            </span>
                          </span>
                        </span>
                      </Td>
                      <Td className={cell}>
                        <StateBadge state={r.state} />
                      </Td>
                      <Td className={cell}>
                        <Plays value={r.plays} />
                      </Td>
                      <Td className={`${cell} whitespace-nowrap tnum`}>
                        {formatHours(r.adSeconds)}
                      </Td>
                      <Td className={`${cell} whitespace-nowrap tnum`}>
                        {formatHours(r.operating)}
                      </Td>
                      <Td
                        className={`${cell} min-w-[160px] [overflow-wrap:anywhere]`}
                      >
                        {r.currentName ?? '—'}
                      </Td>
                      <Td className={`${cell} whitespace-nowrap tnum`}>
                        {formatAgo(r.lastSeen, now)}
                      </Td>
                      <Td className={cell}>
                        <button
                          type="button"
                          aria-expanded={open}
                          aria-label={`Подробности: ${r.name}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            toggle()
                          }}
                          className="-m-2 flex h-9 w-9 items-center justify-center text-ink-muted hover:text-ink focus-ring"
                        >
                          <ChevronDown
                            size={17}
                            aria-hidden="true"
                            className={cn(
                              'transition-transform',
                              open && 'rotate-180',
                            )}
                          />
                        </button>
                      </Td>
                    </Tr>
                    {open && (
                      <tr>
                        <td
                          colSpan={8}
                          className="border-b border-line bg-ink/[0.05] p-0 shadow-[inset_4px_0_0_var(--color-indigo-500)]"
                        >
                          <Details
                            row={r}
                            now={now}
                            video={files.find((f) => f.id === r.currentId)}
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </Table>
          <Pager
            page={shown.page}
            pageSize={pageSize}
            total={sorted.length}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </div>
      ) : (
        !query && (
          <p className="rounded-xl border border-line bg-hatch px-6 py-14 text-center text-sm text-ink-muted">
            Экранов с таким статусом нет.
          </p>
        )
      )}
    </>
  )
}

/** Раскрытая строка: что на экране сейчас и показы по роликам. */
function Details({
  row: r,
  video,
  now,
}: {
  row: AnalyticsRow
  video?: VideoFile
  now: Date
}) {
  // Минуты роликов — так, чтобы в сумме вышло «Итого».
  const minutes = wholeMinutes(r.lines.map((l) => l.seconds))
  const facts: [icon: LucideIcon, value: string, label: string][] = [
    [Play, num(r.plays), 'подтверждённых показов'],
    [Clock, formatHours(r.operating), 'работал экран'],
    [Monitor, formatHours(r.adSeconds), 'шла реклама'],
    [Activity, formatAgo(r.lastSeen, now), 'последняя связь'],
  ]
  return (
    // Таблица на телефоне шире экрана — подробности держим в видимой части.
    <div className="sticky left-0 w-[min(100%,calc(100vw-3rem))] p-3 sm:p-4">
      <div className="grid gap-6 rounded-xl border border-line bg-surface p-3 sm:p-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,360px)_260px_minmax(0,1fr)]">
        <div className="min-w-0">
          {video ? (
            <NowPlaying key={video.id} {...video} />
          ) : (
            <p className="flex aspect-video items-center justify-center rounded-lg bg-hatch px-4 text-center text-sm text-ink-muted">
              {r.state === 'offline'
                ? 'Экран без связи'
                : r.lines.length
                  ? 'Показы за прошедший день'
                  : 'Роликов в эфире нет'}
            </p>
          )}
        </div>
        <div className="min-w-0">
          <p className="mb-3 font-display text-[16px] font-bold text-ink [overflow-wrap:anywhere]">
            {video?.name ?? r.name}
          </p>
          <dl className="space-y-3">
            {facts.map(([Icon, value, label]) => (
              <div key={label} className="flex items-center gap-3">
                <Icon
                  size={20}
                  strokeWidth={1.75}
                  className="shrink-0 text-indigo-500"
                  aria-hidden="true"
                />
                <div className="flex min-w-0 flex-col-reverse">
                  <dt className="text-xs text-ink-soft">{label}</dt>
                  <dd className="font-bold leading-tight text-ink tnum">
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
        <div className="min-w-0 border-line lg:col-span-2 xl:col-span-1 xl:border-l xl:pl-6">
          <p className="mb-3 font-display text-[16px] font-bold text-ink">
            Показы по роликам
          </p>
          {r.lines.length ? (
            <Table className="min-w-0">
              <thead>
                <tr>
                  <Th className={small}>Ролик</Th>
                  <Th className={`${small} max-sm:hidden`}>Длительность</Th>
                  <Th className={small}>Показы</Th>
                  <Th className={small}>Время в эфире</Th>
                </tr>
              </thead>
              <tbody>
                {r.lines.map((l, i) => (
                  <Tr key={l.videoId} className="last:[&>td]:border-b">
                    <Td
                      className={`${small} py-2.5 align-middle [overflow-wrap:anywhere]`}
                    >
                      {l.name}
                      <span className="block text-xs text-ink-muted sm:hidden">
                        {formatSeconds(l.duration)}
                      </span>
                    </Td>
                    <Td className="whitespace-nowrap py-2.5 align-middle tnum max-sm:hidden">
                      {formatSeconds(l.duration)}
                    </Td>
                    <Td className={`${small} py-2.5 align-middle`}>
                      <Plays value={l.plays} />
                    </Td>
                    <Td
                      className={`${small} whitespace-nowrap py-2.5 align-middle tnum`}
                    >
                      {formatHours(minutes[i])}
                    </Td>
                  </Tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="font-bold text-ink">
                  <th scope="row" className={`${small} py-3 text-left`}>
                    Итого
                  </th>
                  <td className="max-sm:hidden" />
                  <td className={`${small} py-3`}>
                    <Plays value={r.plays} />
                  </td>
                  <td className={`${small} whitespace-nowrap py-3 tnum`}>
                    {formatHours(r.adSeconds)}
                  </td>
                </tr>
              </tfoot>
            </Table>
          ) : (
            <p className="text-sm text-ink-muted">
              В этот день роликов на экране не было.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/** Число показов оранжевой пилюлей; ноль — серой, чтобы не спорил с делом. */
function Plays({ value }: { value: number }) {
  return (
    <span
      className={cn(
        'inline-block min-w-12 rounded-full px-2.5 py-0.5 text-center text-[13px] font-bold tnum',
        value ? 'bg-indigo-500 text-white' : 'bg-ink/12 text-ink-soft',
      )}
    >
      {num(value)}
    </span>
  )
}
