'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { MonitorPlay, RefreshCw } from 'lucide-react'
import { ListSearch, matches } from '@/components/advertisers/ListSearch'
import type { BrandOption } from '@/components/content/VideoFields'
import { NewVideoDrawer } from '@/components/content/VideoForm'
import { Pager } from '@/components/orders/Pager'
import { Button } from '@/components/ui/Button'
import { ListOrGrid, ViewSwitch } from '@/components/ui/ListOrGrid'
import { SelectField } from '@/components/ui/SelectField'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { paginate } from '@/lib/paginate'
import { SCREEN_STATE, SCREEN_STATES, markAll, sameCity } from '@/lib/screens'
import { ALL, CityFilter } from './CityFilter'
import { EditScreenDrawer } from './ScreenForm'
import { ScreenGrid } from './ScreenGrid'
import { ScreenTable } from './ScreenTable'

/** Экраны списком или карточками: поиск, фильтры, отметки, правка, ролик. */
export function ScreensView({
  rows,
  cities,
  brands,
  canEdit,
  status = ALL,
}: {
  rows: ScreenRow[]
  cities: string[]
  /** Бренды для формы ролика. */
  brands: BrandOption[]
  canEdit: boolean
  /** Фильтр по статусу, с которым открыли раздел. */
  status?: string
}) {
  const router = useRouter()
  const [refreshing, startRefresh] = useTransition()
  const [query, setQuery] = useState('')
  const [state, setState] = useState(status)
  const [pickedCity, setCity] = useState(ALL)
  // Город могли переименовать правкой — тогда фильтр по нему снимается.
  const city = cities.includes(pickedCity) ? pickedCity : ALL
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  /** Список стал другим — смотрим его с начала. */
  const fromStart =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value)
      setPage(1)
    }
  const resetFilters = () => {
    setState(ALL)
    setCity(ALL)
    setPage(1)
  }
  const [editing, setEditing] = useState({ id: '', open: false, round: 0 })
  const edited = rows.find((s) => s.id === editing.id)

  const [marked, setMarked] = useState<string[]>([])
  // Отмеченный экран могли отключить — на него ролик уже не поставить.
  const picked = rows
    .filter((s) => s.state !== 'disabled' && marked.includes(s.id))
    .map((s) => s.id)
  const [adding, setAdding] = useState({
    open: false,
    round: 0,
    ids: [] as string[],
    /** Форма открыта для отмеченных: после сохранения отметки снимаются. */
    forMarked: false,
  })
  const addVideo = (ids: string[], forMarked: boolean) =>
    setAdding((a) => ({ open: true, round: a.round + 1, ids, forMarked }))
  const publishButton = useRef<HTMLButtonElement>(null)

  const inFilters = rows.filter(
    (s) =>
      (state === ALL || s.state === state) &&
      (city === ALL || sameCity(s.city, city)),
  )
  const found = inFilters.filter((s) =>
    matches(query, [s.name, s.code, s.city, s.address]),
  )
  const shown = paginate(found, page, pageSize)
  const list = {
    rows: shown.rows,
    found,
    picked,
    ...(canEdit && {
      onEdit: (id: string) =>
        setEditing((e) => ({ id, open: true, round: e.round + 1 })),
      onAddVideo: (id: string) => addVideo([id], false),
      onPick: (ids: string[], on: boolean) =>
        setMarked((m) => markAll(m, ids, on)),
    }),
  }

  return (
    <>
      <ListSearch
        value={query}
        onChange={fromStart(setQuery)}
        placeholder="Название, ID или адрес"
        found={found.length}
        total={rows.length}
        filtered={state !== ALL || city !== ALL}
        onReset={() => {
          setQuery('')
          resetFilters()
        }}
      >
        <div className="w-[calc(50%-6px)] sm:w-52">
          <SelectField
            name="stateFilter"
            label="Статус"
            value={state}
            onChange={fromStart(setState)}
            options={[
              { value: ALL, label: 'Все статусы' },
              ...SCREEN_STATES.map((v) => ({
                value: v,
                label: SCREEN_STATE[v].label,
              })),
            ]}
          />
        </div>
        <div className="w-[calc(50%-6px)] sm:w-60">
          <CityFilter
            cities={cities}
            value={city}
            onChange={fromStart(setCity)}
          />
        </div>
        <ViewSwitch storageKey="screens-grid" />
      </ListSearch>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {canEdit && (
          <Button
            ref={publishButton}
            variant="secondary"
            onClick={() => addVideo(picked, true)}
          >
            <MonitorPlay size={18} aria-hidden="true" />
            Опубликовать контент
          </Button>
        )}
        <Button
          variant="secondary"
          // Не disabled: иначе кнопка потеряла бы фокус.
          aria-disabled={refreshing || undefined}
          onClick={() => {
            if (!refreshing) startRefresh(() => router.refresh())
          }}
        >
          <RefreshCw
            size={17}
            aria-hidden="true"
            className={cn(refreshing && 'motion-safe:animate-spin')}
          />
          {refreshing ? 'Обновляем…' : 'Обновить'}
        </Button>
        {canEdit && (
          <p role="status" className="text-[13px] text-ink-soft tnum">
            {picked.length > 0 && `Отмечено: ${picked.length}`}
          </p>
        )}
        {picked.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setMarked([])
              // Сама кнопка исчезнет — фокус не должен пропасть с ней.
              publishButton.current?.focus()
            }}
            className="text-[13px] font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            Снять отметки
          </button>
        )}
        <p className="ml-auto flex items-center gap-4 text-[13px] text-ink-soft">
          <span className="hidden sm:inline">Статус:</span>
          <span className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full bg-success"
              aria-hidden="true"
            />
            {SCREEN_STATE.online.label}
          </span>
          <span className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full bg-danger"
              aria-hidden="true"
            />
            {SCREEN_STATE.offline.label}
          </span>
        </p>
      </div>

      {found.length > 0 && (
        <>
          <ListOrGrid
            storageKey="screens-grid"
            table={<ScreenTable {...list} />}
            grid={<ScreenGrid {...list} />}
          />
          <Pager
            page={shown.page}
            pageSize={pageSize}
            total={found.length}
            onPage={setPage}
            onPageSize={fromStart(setPageSize)}
          />
        </>
      )}
      {inFilters.length === 0 && !query && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-line bg-hatch px-6 py-14 text-center">
          <p className="text-sm text-ink-muted">
            С такими фильтрами экранов нет.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            Показать все экраны
          </button>
        </div>
      )}
      {canEdit && (
        <NewVideoDrawer
          brands={brands}
          screens={rows}
          screenIds={adding.ids}
          open={adding.open}
          onClose={() => setAdding((a) => ({ ...a, open: false }))}
          round={adding.round}
          onSaved={() => {
            if (adding.forMarked) setMarked([])
          }}
        />
      )}
      {edited && (
        <EditScreenDrawer
          screen={edited}
          cities={cities}
          open={editing.open}
          onClose={() => setEditing((e) => ({ ...e, open: false }))}
          round={editing.round}
        />
      )}
    </>
  )
}
