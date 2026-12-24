'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { Menu } from '@base-ui/react/menu'
import { MoreHorizontal, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface RowAction {
  label: string
  icon: LucideIcon
  /** Действие или ссылка — что-то одно. */
  onClick?: () => void
  href?: string
  /** Файл по ссылке открыть в новой вкладке. */
  external?: boolean
  tone?: 'danger'
  disabled?: boolean
}

const item =
  'flex min-h-10 cursor-pointer select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-semibold outline-none data-disabled:cursor-default data-disabled:opacity-45'

/**
 * Меню «…» у строки или карточки. Рисуется поверх страницы, поэтому таблица
 * его не обрезает; работает со стрелками, Enter и Esc.
 */
export function RowMenu({
  label,
  actions,
}: {
  /** Чьё это меню: «Действия: Labzak». */
  label: string
  actions: RowAction[]
}) {
  // Окно открываем, когда меню закрылось и вернуло фокус на кнопку: на неё же
  // фокус придёт и после окна.
  const chosen = useRef<(() => void) | null>(null)

  return (
    <Menu.Root
      modal={false}
      onOpenChangeComplete={(open) => {
        if (open) return
        chosen.current?.()
        chosen.current = null
      }}
    >
      <Menu.Trigger
        aria-label={label}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-ink/8 hover:text-ink data-popup-open:bg-ink/8 data-popup-open:text-ink focus-ring"
      >
        <MoreHorizontal size={20} aria-hidden="true" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={4} className="isolate z-50">
          <Menu.Popup className="min-w-52 rounded-xl border border-line bg-popover p-1 shadow-lift outline-none">
            {actions.map((a) => {
              const content = (
                <>
                  <a.icon size={16} className="shrink-0" aria-hidden="true" />
                  {a.label}
                </>
              )
              const className = cn(
                item,
                a.tone === 'danger'
                  ? 'text-danger data-highlighted:bg-danger/15'
                  : 'text-ink-soft data-highlighted:bg-indigo-50 data-highlighted:text-ink',
              )
              return a.href && !a.disabled ? (
                <Menu.LinkItem
                  key={a.label}
                  closeOnClick
                  className={className}
                  render={
                    a.external ? (
                      <a href={a.href} target="_blank" rel="noopener" />
                    ) : (
                      <Link href={a.href} />
                    )
                  }
                >
                  {content}
                </Menu.LinkItem>
              ) : (
                <Menu.Item
                  key={a.label}
                  disabled={a.disabled}
                  className={className}
                  onClick={() => {
                    chosen.current = a.onClick ?? null
                  }}
                >
                  {content}
                </Menu.Item>
              )
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
