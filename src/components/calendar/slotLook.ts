import type { CSSProperties } from 'react'
import { textOn } from '@/lib/palette'

/**
 * Вид слота: всегда сплошной цвет формата из справочника — статус
 * показывает плашка (StatusPill) справа, а не бледность заливки.
 * Вышедший — тот же цвет, но приглушённый.
 * Чужой слот у рекламодателя — серая штриховка «Занято».
 */
export function slotLook(
  color: string,
  masked: boolean,
  passed = false,
): { className: string; style: CSSProperties } {
  if (masked) {
    return {
      className: 'bg-hatch border border-dashed border-ink/20 text-ink-muted',
      style: { backgroundColor: 'rgba(255, 255, 255, 0.04)' },
    }
  }
  // Вышедший — приглушённый тон формата со светлым текстом: прозрачность гасила бы
  // и подпись, а она должна читаться.
  if (passed) {
    return {
      className: 'text-ink',
      style: {
        backgroundColor: `color-mix(in srgb, ${color} 34%, var(--color-surface))`,
      },
    }
  }
  return {
    className: '',
    style: { backgroundColor: color, color: textOn(color) },
  }
}
