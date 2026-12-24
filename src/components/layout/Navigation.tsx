'use client'

import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import { Logo } from '@/components/Logo'
import { homeFor, navFor, sectionNo } from '@/lib/nav'
import { useSessionUser } from '@/components/session/SessionProvider'
import { cn } from '@/lib/cn'

/** Разделы, доступные роли текущего пользователя, в порядке меню. */
export function useNavItems() {
  return navFor(useSessionUser()?.role)
}

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

/**
 * Боковое меню на широком экране: логотип и разделы столбцом. Держится
 * на месте при прокрутке страницы; выбранный раздел залит изумрудом.
 */
export function Sidebar() {
  const items = useNavItems()
  const home = homeFor(useSessionUser()?.role)
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 z-30 hidden h-dvh w-60 shrink-0 flex-col border-r border-forest-line bg-forest text-white xl:flex">
      <Link
        href={home}
        className="flex h-16 shrink-0 items-center border-b border-forest-line px-5 focus-ring"
      >
        <Logo size={36} inverted />
      </Link>

      <nav
        aria-label="Разделы"
        className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-3"
      >
        {items.map((it) => {
          const active = isActive(pathname, it.href)
          const Icon = it.icon
          return (
            <Link
              key={it.href}
              href={it.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex min-h-11 shrink-0 items-center gap-3 rounded-md px-3 py-2 text-[13px] font-semibold leading-tight transition-colors focus-ring',
                active
                  ? 'bg-indigo-500 text-white'
                  : 'text-white/70 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className="shrink-0"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">{it.label}</span>
              <PendingMark />
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

/** Точка у пункта: мигает, пока раздел открывается, — клик виден сразу. */
function PendingMark() {
  const { pending } = useLinkStatus()
  return (
    <span
      aria-hidden="true"
      className={cn(
        'h-1.5 w-1.5 shrink-0',
        pending ? 'bg-lime-300 motion-safe:animate-pulse' : 'bg-transparent',
      )}
    />
  )
}

/** Мобильное меню: крупные строки-указатели на тёмном фоне. */
export function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const items = useNavItems()
  const pathname = usePathname()

  return (
    <nav className="border-b border-forest-line bg-forest px-5 pb-6 pt-2 shadow-lift">
      {items.map((it, index) => {
        const active = isActive(pathname, it.href)
        const Icon = it.icon
        return (
          <Link
            key={it.href}
            href={it.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group flex items-center gap-4 border-b border-forest-line py-4 transition-colors focus-ring',
              active ? 'text-white' : 'text-white/70 hover:text-white',
            )}
          >
            <span
              className={cn(
                'font-mono text-[11px] font-semibold',
                active ? 'text-lime-300' : 'text-white/50',
              )}
            >
              {sectionNo(index)}
            </span>
            <Icon size={18} strokeWidth={1.75} className="shrink-0" />
            <span className="flex-1 font-display text-base font-semibold">
              {it.label}
            </span>
            {active && <span className="h-2 w-2 bg-lime-300" />}
          </Link>
        )
      })}
    </nav>
  )
}
