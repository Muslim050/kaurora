import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SelectField } from '@/components/ui/SelectField'
import { cn } from '@/lib/cn'
import { pageNumbers } from '@/lib/paginate'

const button =
  'flex h-9 min-w-9 items-center justify-center rounded-md border px-2 focus-ring aria-disabled:opacity-40'
const idle = 'border-line bg-surface hover:border-ink/60'

export const PAGE_SIZES = [10, 25, 50]

/** Какие записи показаны и листание страниц. */
export function Pager({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
}: {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  /** Есть — рядом номера страниц и выбор, сколько строк показывать. */
  onPageSize?: (size: number) => void
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const range = total
    ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} из ${total}`
    : '0'
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-muted">
      <span className="text-[13px] tnum">
        {onPageSize ? `Показано ${range}` : range}
      </span>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex gap-1">
          <button
            type="button"
            aria-label="Предыдущая страница"
            // Не disabled: на краю списка кнопка потеряла бы фокус.
            aria-disabled={page <= 1 || undefined}
            onClick={() => page > 1 && onPage(page - 1)}
            className={cn(button, idle)}
          >
            <ChevronLeft size={16} />
          </button>
          {onPageSize &&
            pageNumbers(page, pages).map((n, i) =>
              n === null ? (
                <span key={`gap-${i}`} className="px-1 leading-9">
                  …
                </span>
              ) : (
                <button
                  key={n}
                  type="button"
                  aria-label={`Страница ${n}`}
                  aria-current={n === page ? 'page' : undefined}
                  onClick={() => onPage(n)}
                  className={cn(
                    button,
                    'font-semibold tnum',
                    n === page
                      ? 'border-indigo-500 bg-indigo-500 text-white'
                      : idle,
                  )}
                >
                  {n}
                </button>
              ),
            )}
          <button
            type="button"
            aria-label="Следующая страница"
            aria-disabled={page >= pages || undefined}
            onClick={() => page < pages && onPage(page + 1)}
            className={cn(button, idle)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
        {onPageSize && (
          <div className="flex items-center gap-3">
            <span className="text-[13px]">Строк на странице</span>
            <div className="w-20">
              <SelectField
                name="pageSize"
                label="Строк на странице"
                value={String(pageSize)}
                onChange={(size) => onPageSize(Number(size))}
                options={PAGE_SIZES.map((n) => ({
                  value: String(n),
                  label: String(n),
                }))}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
