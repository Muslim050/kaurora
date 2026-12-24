'use client'

import { useRef, useState } from 'react'
import { Clapperboard } from 'lucide-react'
import { ListSearch, matches } from '@/components/advertisers/ListSearch'
import type { BrandOption } from '@/components/content/VideoFields'
import { NewVideoDrawer } from '@/components/content/VideoForm'
import { Button } from '@/components/ui/Button'
import { ListOrGrid } from '@/components/ui/ListOrGrid'
import { SelectField } from '@/components/ui/SelectField'
import type { ScreenRow } from '@/lib/data/screens'
import { SCREEN_STATE, SCREEN_STATES, sameCity } from '@/lib/screens'
import { ALL, CityFilter } from './CityFilter'
import { EditScreenDrawer } from './ScreenForm'
import { ScreenGrid } from './ScreenGrid'
import { ScreenTable } from './ScreenTable'

/** Экраны таблицей или карточками: поиск, статус, город, правка, ролик. */
export function ScreensView({
  rows,
  cities,
  brands,
  canEdit,
}: {
  rows: ScreenRow[]
  cities: string[]
  /** Бренды для формы ролика. */
  brands: BrandOption[]
  canEdit: boolean
}) {
  const [query, setQuery] = useState('')
  const [state, setState] = useState(ALL)
  const [pickedCity, setCity] = useState(ALL)
  // Город могли переименовать правкой — тогда фильтр по нему снимается.
  const city = cities.includes(pickedCity) ? pickedCity : ALL
  const resetFilters = () => {
    setState(ALL)
    setCity(ALL)
  }
  const [editing, setEditing] = useState({ id: '', open: false, round: 0 })
  const edited = rows.find((s) => s.id === editing.id)

  const [marked, setMarked] = useState<string[]>([])
  // Отмеченный экран могли отключить — на него ролик уже не поставить.
  const picked = rows
    .filter((s) => s.state !== 'disabled' && marked.includes(s.id))
    .map((s) => s.id)
  const [adding, setAdding] = useState({ open: false, round: 0 })
  const addButton = useRef<HTMLButtonElement>(null)

  const inFilters = rows.filter(
    (s) =>
      (state === ALL || s.state === state) &&
      (city === ALL || sameCity(s.city, city)),
  )
  const found = inFilters.filter((s) =>
    matches(query, [s.name, s.code, s.city, s.address]),
  )
  const list = {
    rows: found,
    onEdit: canEdit
      ? (id: string) =>
          setEditing((e) => ({ id, open: true, round: e.round + 1 }))
      : undefined,
    picked,
    onPick: canEdit
      ? (id: string, on: boolean) =>
          setMarked((m) => (on ? [...m, id] : m.filter((x) => x !== id)))
      : undefined,
  }

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:w-[460px]">
        <SelectField
          name="stateFilter"
          label="Статус"
          value={state}
          onChange={setState}
          options={[
            { value: ALL, label: 'Все статусы' },
            ...SCREEN_STATES.map((v) => ({
              value: v,
              label: SCREEN_STATE[v].label,
            })),
          ]}
        />
        <CityFilter cities={cities} value={city} onChange={setCity} />
      </div>
      <ListSearch
        value={query}
        onChange={setQuery}
        placeholder="Название, ID или адрес"
        found={found.length}
        total={rows.length}
        filtered={state !== ALL || city !== ALL}
        onReset={() => {
          setQuery('')
          resetFilters()
        }}
      />
      {canEdit && (
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-surface px-4 py-3">
          <p role="status" className="text-[13px] text-ink-soft tnum">
            {picked.length
              ? `Отмечено экранов: ${picked.length}`
              : 'Отметьте экраны, чтобы поставить на них ролик.'}
          </p>
          {picked.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMarked([])
                // Сама кнопка исчезнет — фокус не должен пропасть с ней.
                addButton.current?.focus()
              }}
              className="text-[13px] font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
            >
              Снять отметки
            </button>
          )}
          <Button
            ref={addButton}
            size="sm"
            variant="secondary"
            className="ml-auto"
            onClick={() =>
              setAdding((a) => ({ open: true, round: a.round + 1 }))
            }
          >
            <Clapperboard size={15} aria-hidden="true" />
            Добавить видео
          </Button>
        </div>
      )}
      {found.length > 0 && (
        <ListOrGrid
          storageKey="screens-grid"
          table={<ScreenTable {...list} />}
          grid={<ScreenGrid {...list} />}
        />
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
          screenIds={picked}
          open={adding.open}
          onClose={() => setAdding((a) => ({ ...a, open: false }))}
          round={adding.round}
          onSaved={() => setMarked([])}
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
