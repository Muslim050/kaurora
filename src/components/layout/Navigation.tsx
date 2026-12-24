'use client'

import { Fragment } from 'react'
import Link, { useLinkStatus } from 'next/link'
import { usePathname } from 'next/navigation'
import { navFor, sectionNo } from '@/lib/nav'
import { useSessionUser } from '@/components/session/SessionProvider'
import { cn } from '@/lib/cn'

/** Разделы, доступные роли текущего пользователя, в порядке меню. */
export function useNavItems() {
  return navFor(useSessionUser()?.role)
}

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

/**
 * Разделы строкой в шапке, от lg; выбранный залит оранжевым. «Настройки»
 * отделены чертой, как в макете: это не раздел сети.
 */
export function TopNav() {
  const items = useNavItems()
  const pathname = usePathname()

  return (
    <nav
      aria-label="Разделы"
      className="hidden min-w-0 items-center gap-1 lg:flex xl:gap-2"
    >
      {items.map((it) => {
        const active = isActive(pathname, it.href)
        const Icon = it.icon
        return (
          <Fragment key={it.href}>
            {it.href === '/staff' && (
              <span
                aria-hidden="true"
                className="mx-1 h-6 w-px shrink-0 bg-forest-line xl:mx-2"
              />
            )}
            <Link
              href={it.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-3 text-[13.5px] font-semibold transition-colors focus-ring xl:px-4',
                active
                  ? 'bg-indigo-500 text-white'
                  : 'text-white/75 hover:bg-white/8 hover:text-white',
              )}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className="shrink-0"
                aria-hidden="true"
              />
              {it.label}
              <PendingMark />
            </Link>
          </Fragment>
        )
      })}
    </nav>
  )
}

/** Полоска под пунктом: мигает, пока раздел открывается, — клик виден сразу. */
function PendingMark() {
  const { pending } = useLinkStatus()
  return (
    pending && (
      <span
        aria-hidden="true"
        className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-lime-300 motion-safe:animate-pulse"
      />
    )
  )
}

/** Мобильное меню: крупные строки, выбранная залита оранжевым. */
export function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const items = useNavItems()
  const pathname = usePathname()

  return (
    <nav className="border-b border-forest-line bg-forest px-3 pb-4 pt-2 shadow-lift">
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
              'flex items-center gap-4 rounded-md px-3 py-3.5 transition-colors focus-ring',
              active
                ? 'bg-indigo-500 text-white'
                : 'text-white/75 hover:bg-white/8 hover:text-white',
            )}
          >
            <span
              className={cn(
                'font-mono text-[11px] font-semibold',
                active ? 'text-white' : 'text-white/50',
              )}
            >
              {sectionNo(index)}
            </span>
            <Icon size={18} strokeWidth={1.75} className="shrink-0" />
            <span className="flex-1 font-display text-base font-semibold">
              {it.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
