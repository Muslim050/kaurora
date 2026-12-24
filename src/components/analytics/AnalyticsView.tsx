'use client'

import { Fragment, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronsUpDown,
  Clock,
  Download,
  Monitor,
  PlayCircle,
  Wifi,
} from 'lucide-react'
import { StatCard } from '@/components/StatCard'
import { ListSearch } from '@/components/advertisers/ListSearch'
import { VideoThumb } from '@/components/content/parts'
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
  type AnalyticsRow,
} from '@/lib/analytics'
import { cn } from '@/lib/cn'
import type { AttachedFile } from '@/lib/files'
import { SCREEN_STATE } from '@/lib/screens'
import { formatSeconds } from '@/lib/videos'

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
  const [openId, setOpenId] = useState<string | null>(null)

  const found = filterRows(rows, { q: query, status })
  const sorted = [...found].sort(
    (a, b) =>
      compare(a, b, sort.key) * (sort.desc ? -1 : 1) ||
      a.name.localeCompare(b.name, 'ru'),
  )
  // Итоги — из тех же строк, что в таблице.
  const totals = analyticsTotals(found)
  const report = new URLSearchParams({ date, status, q: query.trim() })

  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Экранов" value={totals.screens} icon={Monitor} />
        <StatCard
          label="Онлайн"
          value={totals.online}
          icon={Wifi}
          tone="success"
          index={1}
        />
        <StatCard
          label="Показов"
          value={num(totals.plays)}
          icon={PlayCircle}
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

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] lg:w-[620px]">
        <SelectField
          name="statusFilter"
          label="Статус"
          value={status}
          onChange={setStatus}
          options={[
            { value: ALL, label: 'Все статусы' },
            { value: 'online', label: SCREEN_STATE.online.label },
            { value: 'offline', label: SCREEN_STATE.offline.label },
          ]}
        />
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
        {/* Обычная ссылка: файл скачивается с теми же фильтрами. */}
        <a
          href={`/api/analytics/export?${report}`}
          download
          title="Скачать отчёт по этим фильтрам"
          className="flex h-11 items-center justify-center gap-2 rounded-md border border-ink/25 bg-surface px-4 text-sm font-semibold text-ink transition-colors hover:border-ink focus-ring"
        >
          <Download size={16} aria-hidden="true" />
          Excel
        </a>
      </div>
      <ListSearch
        value={query}
        onChange={setQuery}
        placeholder="Название, ID или адрес экрана"
        found={found.length}
        total={rows.length}
        filtered={status !== ALL}
        onReset={() => {
          setQuery('')
          setStatus(ALL)
        }}
      />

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
                        onClick={() =>
                          setSort((s) => ({
                            key,
                            desc:
                              s.key === key ? !s.desc : BIG_FIRST.includes(key),
                          }))
                        }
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
              {sorted.map((r) => {
                const open = r.id === openId
                const toggle = () => setOpenId(open ? null : r.id)
                return (
                  <Fragment key={r.id}>
                    <Tr
                      onClick={toggle}
                      className={cn(
                        'cursor-pointer',
                        open && 'bg-indigo-50/60',
                      )}
                    >
                      <Td className="min-w-[190px]">
                        <span className="block font-semibold text-ink [overflow-wrap:anywhere]">
                          {r.name}
                        </span>
                        <span className="text-xs text-ink-muted">
                          {r.place || r.code}
                        </span>
                      </Td>
                      <Td>
                        <StateBadge state={r.state} />
                      </Td>
                      <Td className="font-semibold text-ink tnum">
                        {num(r.plays)}
                      </Td>
                      <Td className="whitespace-nowrap tnum">
                        {formatHours(r.adSeconds)}
                      </Td>
                      <Td className="whitespace-nowrap tnum">
                        {formatHours(r.operating)}
                      </Td>
                      <Td className="min-w-[160px] [overflow-wrap:anywhere]">
                        {r.currentName ?? '—'}
                      </Td>
                      <Td className="whitespace-nowrap tnum">
                        {formatAgo(r.lastSeen, now)}
                      </Td>
                      <Td>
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
                          className="border-b border-l-4 border-line border-l-indigo-500 bg-paper/50 p-0"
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
  return (
    // Таблица на телефоне шире экрана — подробности держим в видимой части.
    <div className="sticky left-0 grid w-[min(100%,calc(100vw-3rem))] gap-5 p-4 lg:grid-cols-[240px_200px_minmax(0,1fr)]">
      <div className="min-w-0">
        {video ? (
          <>
            <VideoThumb video={video} className="max-w-[320px]" />
            <p className="mt-2 text-xs text-ink-muted">Сейчас на экране</p>
            <p className="text-sm font-semibold text-ink [overflow-wrap:anywhere]">
              {video.name}
            </p>
          </>
        ) : (
          <p className="flex aspect-video max-w-[320px] items-center justify-center rounded-lg bg-hatch px-4 text-center text-sm text-ink-muted">
            {r.state === 'offline'
              ? 'Экран без связи'
              : r.lines.length
                ? 'Показы за прошедший день'
                : 'Роликов в эфире нет'}
          </p>
        )}
      </div>
      <dl className="space-y-3">
        {[
          ['Показы', num(r.plays)],
          ['Время рекламы', formatHours(r.adSeconds)],
          ['Время работы', formatHours(r.operating)],
          ['Последняя связь', formatAgo(r.lastSeen, now)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-ink-muted">{label}</dt>
            <dd className="font-semibold text-ink tnum">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="min-w-0">
        <p className="mb-2 font-display text-[15px] font-bold text-ink">
          Показы по роликам
        </p>
        {r.lines.length ? (
          <Table className="min-w-[420px]">
            <thead>
              <tr>
                <Th>Ролик</Th>
                <Th>Длительность</Th>
                <Th>Показы</Th>
                <Th>Всего</Th>
              </tr>
            </thead>
            <tbody>
              {r.lines.map((l) => (
                <Tr key={l.videoId}>
                  <Td className="[overflow-wrap:anywhere]">{l.name}</Td>
                  <Td className="whitespace-nowrap tnum">
                    {formatSeconds(l.duration)}
                  </Td>
                  <Td className="font-semibold text-ink tnum">
                    {num(l.plays)}
                  </Td>
                  <Td className="whitespace-nowrap tnum">
                    {formatHours(l.seconds)}
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <p className="text-sm text-ink-muted">
            В этот день роликов на экране не было.
          </p>
        )}
      </div>
    </div>
  )
}
