'use client'

import { useState } from 'react'
import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { ChevronDown, Monitor, Search } from 'lucide-react'
import { matches } from '@/components/advertisers/ListSearch'
import { StateBadge } from '@/components/screens/parts'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/shadcn/popover'
import { Button } from '@/components/ui/Button'
import { DemoBadge } from '@/components/ui/DemoBadge'
import { baseControl, useField, useFieldAria } from '@/components/ui/Field'
import { cn } from '@/lib/cn'
import type { ScreenRow } from '@/lib/data/screens'
import { shortList } from '@/lib/videos'

const checkbox = 'h-4 w-4 shrink-0 accent-[var(--color-indigo-500)]'

/**
 * Экраны для ролика: список с поиском и «Выбрать все». Отметки уходят
 * в форму по «Применить» или клику мимо, Escape их отменяет.
 */
export function ScreenPicker({
  name,
  screens,
  value,
  onChange,
}: {
  /** Имя скрытых полей: по одному на экран. */
  name: string
  screens: ScreenRow[]
  value: string[]
  onChange: (ids: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(value)
  const [query, setQuery] = useState('')
  const field = useField()
  const aria = useFieldAria()

  const found = screens.filter((s) => matches(query, [s.name, s.code]))
  const foundIds = found.map((s) => s.id)
  const foundPicked = foundIds.filter((id) => draft.includes(id)).length
  const allPicked = found.length > 0 && foundPicked === found.length
  const chosen = screens.filter((s) => value.includes(s.id))

  const toggle = (ids: string[], on: boolean) =>
    setDraft((d) =>
      on ? [...new Set([...d, ...ids])] : d.filter((id) => !ids.includes(id)),
    )

  return (
    <>
      {value.map((id) => (
        <input key={id} type="hidden" name={name} value={id} />
      ))}
      <Popover
        open={open}
        onOpenChange={(next, { reason }) => {
          if (next) {
            setDraft(value)
            setQuery('')
          } else if (reason !== 'escape-key') {
            // Порядок — как в списке: перестановка отметок не правка.
            onChange(
              screens.filter((s) => draft.includes(s.id)).map((s) => s.id),
            )
          }
          setOpen(next)
        }}
      >
        <PopoverTrigger
          type="button"
          {...aria}
          aria-labelledby={
            field && aria.id ? `${field.labelId} ${aria.id}` : undefined
          }
          className={cn(
            baseControl,
            'flex h-11 cursor-pointer items-center justify-between gap-2 text-left',
            open && 'border-indigo-500 ring-1 ring-indigo-500',
            aria['aria-invalid'] && 'border-danger',
          )}
        >
          <span
            className={cn(
              'truncate',
              chosen.length ? 'text-ink' : 'text-ink-muted',
            )}
          >
            {chosen.length
              ? `${chosen.length} из ${screens.length}: ${shortList(chosen.map((s) => s.name))}`
              : 'Выберите экраны'}
          </span>
          <ChevronDown
            size={16}
            className="shrink-0 text-ink-muted"
            aria-hidden="true"
          />
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label="Выбор экранов"
          // Ниже свободного места список не выходит: прокручивается сам.
          className="max-h-[var(--available-height)] w-[var(--anchor-width)] gap-0 overflow-hidden rounded-xl border border-line p-0 shadow-lift ring-0"
        >
          <div className="relative shrink-0 border-b border-line">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Название или ID"
              aria-label="Поиск экрана"
              autoComplete="off"
              className="h-10 w-full bg-transparent pl-9 pr-3 text-sm text-ink outline-none placeholder:text-ink-muted"
            />
          </div>
          {found.length > 0 ? (
            <>
              <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-3 border-b border-line px-3 text-[13.5px] font-semibold text-ink hover:bg-indigo-50">
                <input
                  type="checkbox"
                  className={checkbox}
                  checked={allPicked}
                  ref={(el) => {
                    if (el) el.indeterminate = foundPicked > 0 && !allPicked
                  }}
                  onChange={(e) => toggle(foundIds, e.target.checked)}
                />
                {query.trim() ? 'Выбрать найденные' : 'Выбрать все'} (
                {found.length})
              </label>
              {/* Колонки внутри прокрутки: сначала заполняется левая. */}
              <div className="max-h-80 min-h-0 overflow-y-auto">
                <ul className="gap-x-4 sm:columns-2">
                  {found.map((s) => (
                    <li key={s.id} className="break-inside-avoid">
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-1.5 hover:bg-indigo-50">
                        <input
                          type="checkbox"
                          className={checkbox}
                          checked={draft.includes(s.id)}
                          onChange={(e) => toggle([s.id], e.target.checked)}
                        />
                        <Monitor
                          size={20}
                          strokeWidth={1.75}
                          className="shrink-0 text-ink-soft"
                          aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] text-ink">
                            {s.name}
                          </span>
                          <span className="block truncate text-xs text-ink-muted tnum">
                            <span className="font-mono">{s.code}</span> ·{' '}
                            {s.width} × {s.height}
                          </span>
                        </span>
                        <StateBadge state={s.state} />
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="px-3 py-4 text-sm text-ink-muted">
              Ничего не нашлось
            </p>
          )}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-line p-3">
            <span role="status" className="text-[13px] text-ink-soft tnum">
              Выбрано: {draft.length} из {screens.length}
            </span>
            <DemoBadge what="статус экранов" />
            <PopoverPrimitive.Close
              render={<Button size="sm" className="ml-auto" />}
            >
              Применить
            </PopoverPrimitive.Close>
          </div>
        </PopoverContent>
      </Popover>
    </>
  )
}
