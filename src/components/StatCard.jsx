'use client'

import { motion } from 'framer-motion'
import { Card } from '@/components/ui/Card'
import { Sparkline } from '@/components/charts/Sparkline'
import { cn } from '@/lib/cn'

// Цвет иконки и цифры: онлайн — зелёный, офлайн — красный.
const TONES = {
  default: { icon: 'text-ink-soft', value: 'text-ink' },
  accent: { icon: 'text-indigo-500', value: 'text-ink' },
  success: { icon: 'text-success', value: 'text-success' },
  danger: { icon: 'text-danger', value: 'text-danger' },
}

/**
 * Показатель: крупная контурная иконка слева, справа подпись и под ней
 * цифра Montserrat, изменение — пилюлей в углу.
 */
export function StatCard({
  label,
  value,
  delta = null,
  deltaTone = 'success',
  spark = null,
  sparkColor = 'var(--color-indigo-500)',
  icon: Icon,
  /** @type {'default' | 'accent' | 'success' | 'danger'} */
  tone = 'default',
  index = 0,
  note = '',
}) {
  return (
    <motion.div
      className="min-w-0"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: index * 0.05,
        duration: 0.35,
        ease: [0.2, 0.9, 0.3, 1],
      }}
    >
      <Card hover className="relative flex h-full items-center p-4 sm:px-6">
        {Icon && (
          <Icon
            strokeWidth={1.75}
            aria-hidden="true"
            className={cn(
              'mr-3 h-7 w-7 shrink-0 sm:mr-6 sm:h-11 sm:w-11',
              TONES[tone].icon,
            )}
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-medium leading-tight text-ink-soft sm:text-sm">
            {label}
          </p>
          <p
            className={cn(
              'mt-1.5 font-display text-[21px] font-bold leading-none tracking-[-0.02em] tnum sm:whitespace-nowrap sm:text-[30px]',
              TONES[tone].value,
            )}
          >
            {value}
          </p>
          {note && (
            <p className="mt-1.5 text-xs leading-tight text-ink-muted">
              {note}
            </p>
          )}
        </div>
        {delta != null && (
          <span
            className={cn(
              'absolute right-3 top-3 rounded-full border px-1.5 py-px font-mono text-[10.5px] font-semibold tnum',
              deltaTone === 'success'
                ? 'border-success/30 bg-success/20 text-success'
                : 'border-danger/35 bg-danger/20 text-danger',
            )}
          >
            {delta}
          </span>
        )}
        {spark && (
          <div className="ml-2 hidden shrink-0 self-end sm:block">
            <Sparkline data={spark} color={sparkColor} width={72} height={32} />
          </div>
        )}
      </Card>
    </motion.div>
  )
}
