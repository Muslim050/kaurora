'use client'

import { useId, useState } from 'react'
import { useSize } from '@/lib/useSize'
import { buildArea } from './paths'
import { cn } from '@/lib/cn'

/**
 * Интерактивный area-график: ломаная, полупрозрачная заливка, тултип.
 * ticks — деления оси значений слева; их края задают границы графика.
 *
 * @param {{
 *   data?: number[],
 *   labels?: string[],
 *   height?: number,
 *   color?: string,
 *   ticks?: number[],
 *   formatTick?: (value: number) => string,
 *   formatValue?: (value: number) => import('react').ReactNode,
 *   className?: string,
 * }} props
 */
export function AreaChart({
  data = [],
  labels = [],
  height = 240,
  color = 'var(--color-indigo-500)',
  formatValue = (v) => v,
  ticks,
  formatTick = String,
  className,
}) {
  const [ref, { width }] = useSize()
  const [hover, setHover] = useState(null)
  const gid = useId().replace(/:/g, '')

  const pad = 10
  const axisH = 26
  const w = Math.max(width, 80)
  const chartH = height - axisH
  const left = ticks ? 52 : pad
  const domain = ticks ? [ticks[0], ticks[ticks.length - 1]] : null
  const { line, area, points } = buildArea(data, w, chartH, pad, domain, left)
  // Направляющие: по делениям оси, а без неё — четвертями.
  const guides = ticks
    ? ticks.map((t) => ({
        at: 1 - (t - domain[0]) / (domain[1] - domain[0] || 1),
        label: formatTick(t),
      }))
    : [0.25, 0.5, 0.75].map((at) => ({ at, label: null }))

  const stepX = points.length > 1 ? points[1].x - points[0].x : 0

  const onMove = (e) => {
    if (!points.length) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const idx = Math.max(
      0,
      Math.min(points.length - 1, Math.round((x - left) / (stepX || 1))),
    )
    setHover(idx)
  }

  const hp = hover != null ? points[hover] : null

  return (
    <div
      ref={ref}
      className={cn('relative w-full', className)}
      style={{ height }}
    >
      {width > 0 && (
        <svg
          width={w}
          height={height}
          onMouseMove={onMove}
          onMouseLeave={() => setHover(null)}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id={`fill-${gid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.45" />
              <stop offset="100%" stopColor={color} stopOpacity="0.04" />
            </linearGradient>
          </defs>

          {/* Горизонтальные направляющие */}
          {guides.map(({ at, label }) => {
            const y = pad + (chartH - pad * 2) * at
            return (
              <g key={at}>
                <line
                  x1={left}
                  x2={w - pad}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-ink/12"
                  strokeDasharray={label ? undefined : '2 4'}
                  strokeWidth="1"
                />
                {label && (
                  <text
                    x={left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-ink-soft text-[11px] tnum"
                  >
                    {label}
                  </text>
                )}
              </g>
            )
          })}

          <path d={area} fill={`url(#fill-${gid})`} />
          <path
            d={line}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Подписи оси X */}
          {labels.map((lb, i) =>
            i % Math.ceil(labels.length / 8) === 0 ? (
              <text
                key={i}
                x={points[i]?.x}
                y={height - 6}
                textAnchor="middle"
                className="fill-ink-soft text-[11px] tnum"
              >
                {lb}
              </text>
            ) : null,
          )}

          {/* Точки значений; под курсором крупнее */}
          {points.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="white"
              stroke={color}
              strokeWidth="2"
            />
          ))}

          {/* Наведение */}
          {hp && (
            <>
              <line
                x1={hp.x}
                x2={hp.x}
                y1={pad}
                y2={chartH}
                stroke={color}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.5"
              />
              <circle
                cx={hp.x}
                cy={hp.y}
                r="5"
                fill="white"
                stroke={color}
                strokeWidth="2"
              />
            </>
          )}
        </svg>
      )}

      {/* Тултип */}
      {hp && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-forest-soft px-3 py-1.5 text-white shadow-lift"
          style={{ left: hp.x, top: hp.y - 10 }}
        >
          <div className="font-mono text-[9.5px] uppercase tracking-wider text-white/55">
            {labels[hover]}
          </div>
          <div className="tnum text-sm font-bold">
            {formatValue(data[hover])}
          </div>
        </div>
      )}
    </div>
  )
}
