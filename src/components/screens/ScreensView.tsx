'use client'

import { useState } from 'react'
import { ListSearch, matches } from '@/components/advertisers/ListSearch'
import { ListOrGrid } from '@/components/ui/ListOrGrid'
import { SelectField } from '@/components/ui/SelectField'
import type { ScreenRow } from '@/lib/data/screens'
import { SCREEN_STATE, SCREEN_STATES, sameCity } from '@/lib/screens'
import { ALL, CityFilter } from './CityFilter'
import { EditScreenDrawer } from './ScreenForm'
import { ScreenGrid } from './ScreenGrid'
import { ScreenTable } from './ScreenTable'

/** Экраны таблицей или карточками: поиск, статус, город, правка. */
export function ScreensView({
  rows,
  cities,
  canEdit,
}: {
  rows: ScreenRow[]
  cities: string[]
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
      {found.length > 0 && (
        <ListOrGrid
          storageKey="screens-grid"
          table={<ScreenTable {...list} />}
          grid={<ScreenGrid {...list} />}
        />
      )}
      {inFilters.length === 0 && !query && (
        <div className="flex flex-col items-center gap-3 border border-line bg-hatch px-6 py-14 text-center">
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
