'use client'

import { useEffect, useRef, useState } from 'react'
import { ExternalLink, Monitor } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import {
  SCREEN_STATE,
  projectPoints,
  sameCity,
  type ScreenState,
} from '@/lib/screens'
import { ALL, CityFilter } from './CityFilter'
import { StateBadge, place } from './parts'

const PIN: Record<ScreenState, string> = {
  online: 'border-success text-success',
  offline: 'border-danger text-danger',
  disabled: 'border-ink-muted text-ink-muted',
}

// Должно совпадать с aspect-[8/5] у схемы.
const ASPECT = 8 / 5

type Located = ScreenRow & { lat: number; lng: number }
export const isLocated = (s: ScreenRow): s is Located =>
  s.lat !== null && s.lng !== null

/** Метки экранов на схеме. */
export function ScreenPins({
  rows,
  picked,
  onPick,
}: {
  rows: Located[]
  picked: string | null
  onPick: (id: string) => void
}) {
  const pins = projectPoints(rows, ASPECT)
  return (
    <div className="relative aspect-[8/5] overflow-hidden rounded-lg border border-line bg-forest bg-blueprint bg-[length:32px_32px]">
      {pins.length === 0 && (
        <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-white/80">
          Координат нет, показывать нечего. Их добавляют в карточке экрана на
          вкладке «Список».
        </p>
      )}
      {pins.map((s) => {
        const on = s.id === picked
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={on}
            aria-label={`${s.name}, ${SCREEN_STATE[s.state].label}`}
            onClick={() => onPick(s.id)}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
            className={cn(
              'group absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md border-2 bg-forest hover:z-20 focus-visible:z-20 focus-ring',
              PIN[s.state],
              on && 'z-10 ring-2 ring-white',
            )}
          >
            <Monitor size={16} aria-hidden="true" />
            {/* В правой половине подпись раскрывается влево. */}
            <span
              className={cn(
                'pointer-events-none absolute top-1/2 max-w-36 -translate-y-1/2 truncate rounded-md bg-forest-soft px-2 py-1 text-xs font-semibold text-ink shadow-lift',
                s.x > 50 ? 'right-[calc(100%+6px)]' : 'left-[calc(100%+6px)]',
                !on &&
                  'invisible group-hover:visible group-focus-visible:visible',
              )}
            >
              {s.name}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Схема расположения по координатам: без улиц, но с верными расстояниями. */
export function ScreenMap({
  rows: all,
  cities,
  initial = null,
}: {
  rows: ScreenRow[]
  cities: string[]
  /** Экран, выбранный по ссылке из списка. */
  initial?: string | null
}) {
  // Дальний город сжимает схему: метки соседей ложатся друг на друга.
  const [city, setCity] = useState(ALL)
  const rows = all.filter((s) => city === ALL || sameCity(s.city, city))
  const [picked, setPicked] = useState(initial)
  const located = rows.filter(isLocated)
  const lost = rows.filter((s) => !isLocated(s))
  const list = useRef<HTMLUListElement>(null)
  // Строку выбранного экрана показываем внутри списка, страницу не двигаем.
  useEffect(() => {
    const box = list.current
    const row = box?.querySelector<HTMLElement>('[data-picked]')
    if (box && row) {
      box.scrollTop = row.offsetTop - (box.clientHeight - row.clientHeight) / 2
    }
  }, [picked])
  const toggle = (id: string) => setPicked((p) => (p === id ? null : id))

  return (
    <>
      {cities.length > 1 && (
        <div className="mb-4 sm:w-[224px]">
          <CityFilter cities={cities} value={city} onChange={setCity} />
        </div>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,max(512px,calc((100dvh-280px)*1.6)))_minmax(300px,1fr)]">
        <section className="min-w-0">
          <ScreenPins rows={located} picked={picked} onPick={toggle} />
          <p className="mt-2 text-xs text-ink-muted">
            Схема по координатам экранов: север сверху, улиц на ней нет.
          </p>
        </section>

        <aside className="min-w-0 space-y-5">
          {located.length > 0 && (
            <ul
              ref={list}
              className="relative overflow-y-auto rounded-xl border border-line bg-surface lg:max-h-[max(320px,calc(100dvh-280px))]"
            >
              {located.map((s) => (
                <li
                  key={s.id}
                  data-picked={s.id === picked || undefined}
                  className={cn(
                    'flex items-start gap-2 border-b border-line px-3 py-2.5 last:border-b-0',
                    s.id === picked && 'bg-indigo-50',
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={s.id === picked}
                    onClick={() => toggle(s.id)}
                    className="min-w-0 flex-1 text-left focus-ring"
                  >
                    <span className="block text-sm font-semibold text-ink [overflow-wrap:anywhere]">
                      {s.name}
                    </span>
                    <span className="mb-1.5 block text-xs text-ink-muted [overflow-wrap:anywhere]">
                      {place(s)}
                    </span>
                    <StateBadge state={s.state} />
                  </button>
                  <a
                    href={`https://www.google.com/maps?q=${s.lat},${s.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Открыть ${s.name} в Google Картах`}
                    title="Открыть в Google Картах"
                    className="flex h-9 w-9 shrink-0 items-center justify-center text-ink-muted transition-colors hover:text-ink focus-ring"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
          {lost.length > 0 && (
            <div>
              <p className="eyebrow mb-2 text-ink-muted">
                Без координат: {lost.length}
              </p>
              <ul className="space-y-1 text-sm text-ink-soft">
                {lost.map((s) => (
                  <li key={s.id} className="[overflow-wrap:anywhere]">
                    {s.name}{' '}
                    <span className="font-mono text-xs text-ink-muted">
                      {s.code}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
