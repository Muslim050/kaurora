'use client'

import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from 'react'
import { useRouter } from 'next/navigation'
import { MonitorPlay, RefreshCw } from 'lucide-react'
import { setScreensPower } from '@/app/actions/screens'
import { ListSearch, matches } from '@/components/advertisers/ListSearch'
import type { BrandOption } from '@/components/content/VideoFields'
import { NewVideoDrawer } from '@/components/content/VideoForm'
import { Pager } from '@/components/orders/Pager'
import { Button } from '@/components/ui/Button'
import { useConfirm } from '@/components/ui/Confirm'
import { ListOrGrid, ViewSwitch } from '@/components/ui/ListOrGrid'
import { SelectField } from '@/components/ui/SelectField'
import { useToast } from '@/components/ui/Toast'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { paginate } from '@/lib/paginate'
import { SCREEN_STATE, SCREEN_STATES, markAll, sameCity } from '@/lib/screens'
import { ALL, CityFilter } from './CityFilter'
import { EditScreenDrawer } from './ScreenForm'
import { ScreenGrid } from './ScreenGrid'
import { ScreenTable } from './ScreenTable'
import { BulkPower } from './BulkPower'
import { PickAll } from './parts'
import { useStoredFlag } from '@/lib/useStoredFlag'

/** Экраны списком или карточками: поиск, фильтры, отметки, правка, ролик. */
export function ScreensView({
  rows: saved,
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
  const toast = useToast()
  const confirm = useConfirm()
  const [asGrid] = useStoredFlag('screens-grid')
  // Ползунок и статус меняются сразу; откажет сервер — вернутся сами.
  const [, startPower] = useTransition()
  const [{ rows, switching }, showPower] = useOptimistic(
    { rows: saved, switching: new Set<string>() },
    (now, { ids, on }: { ids: string[]; on: boolean }) => ({
      rows: now.rows.map((s) =>
        ids.includes(s.id)
          ? { ...s, state: on ? ('online' as const) : ('offline' as const) }
          : s,
      ),
      switching: new Set([...now.switching, ...ids]),
    }),
  )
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

  // Под фильтром по статусу строка уходит вместе с ползунком, когда ответил
  // сервер, — фокус не должен пропасть с ней.
  const powered = useRef(false)
  useEffect(() => {
    if (powered.current && document.activeElement === document.body) {
      publishButton.current?.focus({ preventScroll: true })
    }
    powered.current = false
  }, [saved])

  const switchPower = (ids: string[], on: boolean) => {
    // Экран, который уже переключается, ждёт своего ответа.
    const free = ids.filter((id) => !switching.has(id))
    if (!free.length) return
    startPower(async () => {
      showPower({ ids: free, on })
      powered.current = true
      try {
        const result = await setScreensPower(free, on)
        if (result.ok) toast.success(result.message ?? 'Питание переключено')
        else toast.error(result.error ?? 'Не удалось переключить питание')
      } catch {
        toast.error('Не удалось переключить питание. Попробуйте ещё раз.')
      }
    })
  }
  const switchPicked = async (on: boolean) => {
    const ids = rows
      .filter((s) => picked.includes(s.id) && (s.state === 'online') !== on)
      .map((s) => s.id)
    if (!ids.length) return
    if (!on) {
      const agreed = await confirm({
        title: `Выключить экраны: ${ids.length}?`,
        body: 'Экраны станут офлайн, реклама на них остановится. Включить обратно можно в любой момент.',
        confirmText: 'Выключить',
      })
      if (!agreed) return
    }
    switchPower(ids, on)
  }

  // Место в списке — по ответу сервера, а не сразу: иначе под фильтром на место
  // строки встала бы соседняя и второй клик выключил бы её.
  const known = new Map(saved.map((s) => [s.id, s.state]))
  const inFilters = rows.filter(
    (s) =>
      (state === ALL || known.get(s.id) === state) &&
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
    switching,
    ...(canEdit && {
      onPower: (id: string, on: boolean) => switchPower([id], on),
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
        {canEdit && asGrid && (
          <PickAll
            rows={found}
            picked={picked}
            onPickAll={(ids, on) => setMarked((m) => markAll(m, ids, on))}
          >
            Отметить все
          </PickAll>
        )}
        {canEdit && (
          <p role="status" className="text-[13px] text-ink-soft tnum">
            {picked.length > 0 && `Выбрано: ${picked.length}`}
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
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:ml-auto">
          {canEdit && (
            <BulkPower
              rows={rows.filter((s) => picked.includes(s.id))}
              busy={picked.some((id) => switching.has(id))}
              onSwitch={(on) => void switchPicked(on)}
            />
          )}
          <p className="flex items-center gap-4 text-[13px] text-ink-soft">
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
