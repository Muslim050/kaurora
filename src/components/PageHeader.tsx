import type { ReactNode } from 'react'

/**
 * Заголовок раздела по макету: оранжевая черта слева, крупное название,
 * рядом пометка, справа действия.
 */
export function PageHeader({
  title,
  badge,
  subtitle,
  children,
}: {
  title?: ReactNode
  /** Рядом с названием — например, «Демо-данные». */
  badge?: ReactNode
  subtitle?: ReactNode
  children?: ReactNode
}) {
  return (
    <div className="mb-7 flex shrink-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 border-l-4 border-indigo-500 pl-4 sm:pl-5">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {title && (
            <h1 className="font-display text-display-md font-bold text-ink sm:text-display-lg">
              {title}
            </h1>
          )}
          {badge}
        </div>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
            {subtitle}
          </p>
        )}
      </div>
      {children && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {children}
        </div>
      )}
    </div>
  )
}
