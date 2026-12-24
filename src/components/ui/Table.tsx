import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/** Таблица карточкой: тонкие линии между строк, шапка чуть светлее. */
export function Table({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableElement>) {
  return (
    // relative — иначе sr-only подписи в ячейках растягивают всю страницу.
    <div className="relative overflow-x-auto rounded-xl border border-line bg-surface">
      <table
        className={cn(
          'w-full min-w-[640px] border-collapse text-sm',
          className,
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  )
}

export function Th({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        'border-b border-line bg-ink/[0.05] px-4 py-3 text-left text-[13px] font-bold text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function Td({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn(
        'border-b border-line px-4 py-3.5 align-top text-ink-soft',
        className,
      )}
      {...props}
    />
  )
}

export function Tr({
  className,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={cn(
        'transition-colors last:[&>td]:border-b-0 hover:bg-ink/[0.03]',
        className,
      )}
      {...props}
    />
  )
}
