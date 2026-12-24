'use client'

import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

// Основная кнопка — оранжевая с белой жирной надписью, как в макете;
// остальные — тёмные в тонкой рамке.
const variants = {
  primary:
    'bg-indigo-500 text-white hover:bg-indigo-400 active:translate-y-px disabled:bg-ink/15 disabled:text-ink-muted disabled:opacity-100',
  lime: 'bg-lime-300 text-forest hover:bg-lime-400 active:translate-y-px',
  secondary:
    'bg-surface text-ink border border-ink/25 hover:border-ink/60 hover:bg-ink/5 active:translate-y-px',
  ghost: 'text-ink-soft hover:text-ink hover:bg-ink/6',
  danger:
    'bg-surface text-danger border border-danger/35 hover:bg-danger hover:border-danger hover:text-forest active:translate-y-px',
  dark: 'bg-forest-soft text-white hover:bg-ink/15 active:translate-y-px',
} as const

const sizes = {
  sm: 'h-9 px-3.5 text-[12.5px] gap-1.5 rounded-md',
  md: 'h-11 px-5 text-[13.5px] gap-2 rounded-md',
  lg: 'h-12 px-6 text-sm gap-2.5 rounded-md',
  icon: 'h-10 w-10 rounded-md',
} as const

export type ButtonVariant = keyof typeof variants
export type ButtonSize = keyof typeof sizes

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = 'primary', size = 'md', type = 'button', ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center font-bold tracking-[0.01em] transition-colors duration-150 focus-ring disabled:opacity-40 disabled:pointer-events-none select-none',
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    )
  },
)
