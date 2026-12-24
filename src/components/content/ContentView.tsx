'use client'

import { useState } from 'react'
import { deleteVideo } from '@/app/actions/videos'
import { ListSearch, matches } from '@/components/advertisers/ListSearch'
import { ALL } from '@/components/screens/CityFilter'
import { Pager } from '@/components/orders/Pager'
import { useConfirm } from '@/components/ui/Confirm'
import { ListOrGrid, ViewSwitch } from '@/components/ui/ListOrGrid'
import { SelectField } from '@/components/ui/SelectField'
import { useToast } from '@/components/ui/Toast'
import type { ScreenRow } from '@/lib/data/screens'
import type { VideoRow } from '@/lib/data/videos'
import { paginate } from '@/lib/paginate'
import { categoryLabel } from '@/lib/videos'
import type { BrandOption } from './VideoFields'
import { EditVideoDrawer } from './VideoForm'
import { VideoGrid } from './VideoGrid'
import { VideoTable } from './VideoTable'

/**
 * Обёртка раздела на странице. Она остаётся и у пустого списка, поэтому
 * фокус с исчезнувшей кнопки переносим на неё.
 */
const focusVideos = () => {
  // Пока ролик удалялся, могли открыть форму — из неё фокус не уводим.
  if (document.activeElement?.closest('form')) return
  document.getElementById('videos')?.focus({ preventScroll: true })
}

/** Варианты фильтра из самих роликов: по одному, по алфавиту. */
const optionsOf = (all: string, pairs: [string, string][]) => [
  { value: ALL, label: all },
  ...[...new Map(pairs)]
    .map(([value, label]) => ({ value, label }))
    .sort((a, b) => a.label.localeCompare(b.label, 'ru')),
]

/** Ролики таблицей или карточками: поиск, фильтры, правка, удаление. */
export function ContentView({
  rows,
  screens,
  brands,
  today,
  canEdit,
}: {
  rows: VideoRow[]
  screens: ScreenRow[]
  brands: BrandOption[]
  today: string
  canEdit: boolean
}) {
  const toast = useToast()
  const confirm = useConfirm()
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState({
    brand: ALL,
    category: ALL,
    screen: ALL,
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)
  const [editing, setEditing] = useState({ id: '', open: false, round: 0 })
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const edited = rows.find((v) => v.id === editing.id)

  const options = {
    brand: optionsOf(
      'Все бренды',
      rows.map((v) => [v.advertiserId, v.advertiserName]),
    ),
    category: optionsOf(
      'Все категории',
      rows.map((v) => [v.category, categoryLabel(v.category)]),
    ),
    screen: optionsOf(
      'Все экраны',
      screens
        .filter((s) => rows.some((v) => v.screenIds.includes(s.id)))
        .map((s) => [s.id, s.name]),
    ),
  }
  // Последний ролик варианта могли удалить — тогда фильтр по нему снимается.
  const active = (key: keyof typeof filters) =>
    options[key].some((o) => o.value === filters[key]) ? filters[key] : ALL
  const [brand, category, screen] = [
    active('brand'),
    active('category'),
    active('screen'),
  ]
  const filtered = [brand, category, screen].some((v) => v !== ALL)
  const resetFilters = () => {
    setFilters({ brand: ALL, category: ALL, screen: ALL })
    setPage(1)
  }

  const inFilters = rows.filter(
    (v) =>
      (brand === ALL || v.advertiserId === brand) &&
      (category === ALL || v.category === category) &&
      (screen === ALL || v.screenIds.includes(screen)),
  )
  const found = inFilters.filter((v) =>
    matches(query, [
      v.name,
      v.advertiserName,
      ...screens
        .filter((s) => v.screenIds.includes(s.id))
        .flatMap((s) => [s.name, s.code]),
    ]),
  )

  const remove = async (video: VideoRow) => {
    if (deletingId) {
      toast.info('Ролик ещё удаляется — подождите')
      return
    }
    const agreed = await confirm({
      title: `Удалить ролик «${video.name}»?`,
      body: 'Ролик снимется со всех экранов, файл удалится. Это действие нельзя отменить.',
    })
    if (!agreed) return
    setDeletingId(video.id)
    try {
      const result = await deleteVideo(video.id)
      if (result.ok) toast.success(result.message ?? 'Ролик удалён')
      else toast.error(result.error ?? 'Не удалось удалить ролик')
      // Строки с кнопкой больше нет — фокус остаётся на списке.
      focusVideos()
    } catch {
      toast.error('Не удалось удалить ролик. Попробуйте ещё раз.')
    } finally {
      setDeletingId(null)
    }
  }

  const shown = paginate(found, page, pageSize)
  const list = {
    rows: shown.rows,
    screens,
    today,
    actions: canEdit
      ? {
          onEdit: (id: string) => {
            if (id === deletingId) return
            setEditing((e) => ({ id, open: true, round: e.round + 1 }))
          },
          onDelete: (video: VideoRow) => void remove(video),
          deletingId,
        }
      : undefined,
  }

  return (
    <>
      <ListSearch
        value={query}
        onChange={(next) => {
          setQuery(next)
          setPage(1)
        }}
        placeholder="Название, бренд, экран или его ID"
        found={found.length}
        total={rows.length}
        filtered={filtered}
        onReset={() => {
          setQuery('')
          resetFilters()
        }}
      >
        {(
          [
            ['brand', 'Бренд', brand],
            ['category', 'Категория', category],
            ['screen', 'Экран', screen],
          ] as const
        ).map(([key, label, value]) => (
          <div
            key={key}
            className="w-full sm:w-[calc(33.333%-8px)] lg:w-44 2xl:w-52"
          >
            <SelectField
              name={`${key}Filter`}
              label={label}
              value={value}
              onChange={(next) => {
                setFilters((f) => ({ ...f, [key]: next }))
                setPage(1)
              }}
              options={options[key]}
            />
          </div>
        ))}
        <ViewSwitch storageKey="content-grid" />
      </ListSearch>
      {found.length > 0 && (
        <>
          <ListOrGrid
            storageKey="content-grid"
            table={<VideoTable {...list} />}
            grid={<VideoGrid {...list} />}
          />
          <Pager
            page={shown.page}
            pageSize={pageSize}
            total={found.length}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </>
      )}
      {inFilters.length === 0 && !query && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-line bg-hatch px-6 py-14 text-center">
          <p className="text-sm text-ink-muted">
            С такими фильтрами роликов нет.
          </p>
          <button
            type="button"
            onClick={() => {
              resetFilters()
              focusVideos()
            }}
            className="text-sm font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            Показать все ролики
          </button>
        </div>
      )}
      {edited && (
        <EditVideoDrawer
          video={edited}
          brands={brands}
          screens={screens}
          open={editing.open}
          onClose={() => setEditing((e) => ({ ...e, open: false }))}
          round={editing.round}
        />
      )}
    </>
  )
}
