import { cn } from '@/lib/cn'

/* Контуры сняты с логотипа в макетах: «K» с крылом и наклонные буквы.
   «A» и «R» повторяются, поэтому второй раз они сдвинуты. */
const K =
  'M95 318 210 152H175Q215 112 250 90H362L212 318ZM500 90C468 132 405 150 345 163L338 206 288 208 278 222C315 280 375 312 450 320L376 240 398 232C392 224 380 216 364 211 395 216 425 210 441 186 432 189 420 190 410 187 450 178 478 140 500 90Z'
const A =
  'M463 320 575 178H628L645 320H602L600 296H528L510 320ZM553 264H597L592 212Z'
const U =
  'M688 178H730L702 272Q698 288 712 288H745Q759 288 764 274L795 178H837L804 284Q792 320 752 320H690Q649 320 661 283Z'
const R =
  'M803 320 848 178H960Q997 178 988 210L980 236Q974 254 958 262 972 268 967 285L955 320H913L922 294Q925 284 915 284H858L846 320ZM877 212 867 250H929Q940 250 943 240L948 224Q951 212 940 212Z'
const O =
  'M1050 178H1135Q1180 178 1169 214L1148 285Q1138 320 1100 320H1020Q978 320 989 284L1010 212Q1020 178 1050 178ZM1060 212Q1050 212 1046 224L1031 274Q1027 288 1040 288H1095Q1107 288 1111 275L1126 225Q1130 212 1117 212Z'

/** Логотип Kaurora: надпись цветом текста, рисуется в SVG и не мылится. */
export function Logo({
  size = 32,
  className,
}: {
  /** Высота строки под логотип; сама надпись ниже. */
  size?: number
  className?: string
}) {
  const height = Math.round(size * 0.72)
  return (
    <svg
      role="img"
      aria-label="Kaurora"
      viewBox="90 86 1430 238"
      height={height}
      width={Math.round((height * 1430) / 238)}
      fill="currentColor"
      fillRule="evenodd"
      className={cn('shrink-0 text-white', className)}
    >
      <path d={K} />
      <path d={A} />
      <path d={U} />
      <path d={R} />
      <path d={O} />
      <path d={R} transform="translate(362)" />
      <path d={A} transform="translate(868)" />
    </svg>
  )
}
