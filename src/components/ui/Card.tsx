import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

// Карточка — тёмный блок со скруглением в тонкой рамке, без тени.
// Кликабельная при наведении получает рамку светлее.
export function Card({
  className,
  hover = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        'rounded-xl border border-line bg-surface overflow-auto',
        hover && 'transition-[border-color] duration-200 hover:border-ink/35',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex items-start justify-between gap-4 p-5', className)}
      {...props}
    />
  )
}

export function CardTitle({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        'font-display text-[15px] font-bold tracking-[-0.01em] text-ink',
        className,
      )}
      {...props}
    />
  )
}

export function CardBody({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 pt-0', className)} {...props} />
}
