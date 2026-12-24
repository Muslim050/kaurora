'use client'

import { useRef, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/Field'
import { matches } from '@/lib/matches'

export { matches }

/** Поиск над списком и что делать, когда ничего не нашлось. */
export function ListSearch({
  value,
  onChange,
  placeholder,
  found,
  total,
  filtered = false,
  onReset = () => onChange(''),
  children,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  found: number
  total: number
  /** Список сужен ещё и фильтрами — тогда сброс снимает и их. */
  filtered?: boolean
  onReset?: () => void
  /** Фильтры в той же строке; на узком экране — под поиском. */
  children?: ReactNode
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 grow basis-full lg:basis-64">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            ref={input}
            type="search"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Поиск"
            className="pl-10 pr-10"
          />
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('')
                // Крестик исчезнет — фокус остаётся в поиске.
                input.current?.focus()
              }}
              aria-label="Очистить поиск"
              className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-ink-muted transition-colors hover:text-ink focus-ring"
            >
              <X size={16} />
            </button>
          )}
        </div>
        {children}
      </div>
      {/* Сколько нашлось — для экранного диктора, без лишнего текста на экране. */}
      <p role="status" className="sr-only">
        {value ? `Найдено: ${found} из ${total}` : ''}
      </p>
      {value && found === 0 && (
        <div className="mb-4 flex flex-col items-center gap-3 rounded-xl border border-line bg-hatch px-6 py-14 text-center">
          <p className="text-sm text-ink-muted">
            По запросу «{value.trim()}»{filtered && ' с выбранными фильтрами'}{' '}
            ничего не нашлось.
          </p>
          <button
            type="button"
            onClick={() => {
              onReset()
              input.current?.focus()
            }}
            className="text-sm font-semibold text-indigo-600 underline-offset-2 hover:underline focus-ring"
          >
            {filtered ? 'Сбросить поиск и фильтры' : 'Сбросить поиск'}
          </button>
        </div>
      )}
    </>
  )
}
