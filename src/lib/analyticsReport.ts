import 'server-only'
import writeExcelFile from 'write-excel-file/node'
import { analyticsTotals, type AnalyticsRow } from './analytics'
import {
  INK,
  MUTED,
  boxed,
  numberCell,
  textCell,
  type Cell,
} from './factsReport'
import { SCREEN_STATE } from './screens'

const COLUMNS = [
  { header: 'Экран', width: 24 },
  { header: 'ID', width: 14 },
  { header: 'Локация', width: 30 },
  { header: 'Статус', width: 12 },
  { header: 'Ролик', width: 34 },
  { header: 'Длительность, сек', width: 14 },
  { header: 'Показы', width: 12 },
  { header: 'Время рекламы', width: 14 },
  { header: 'Время работы', width: 14 },
]

/** Часы для Excel: доля суток, поэтому их можно складывать формулой. */
const hoursCell = (seconds: number): Cell =>
  numberCell(seconds / 86_400, '[h]:mm')

/** Отчёт за день: итоги, затем экраны и показы каждого ролика под ними. */
export async function buildAnalyticsReport(
  rows: AnalyticsRow[],
  subtitle: string[],
): Promise<Buffer> {
  const totals = analyticsTotals(rows)
  const line = (value: string, extra: Cell = {}): (Cell | null)[] => [
    { type: String, value, columnSpan: 5, ...extra },
  ]
  const total = (label: string, cell: Cell): (Cell | null)[] => [
    { ...boxed, type: String, value: label },
    { ...cell, fontWeight: 'bold', align: 'left' },
  ]
  const bold: Cell = { fontWeight: 'bold', backgroundColor: '#EEF5F1' }

  const sheet: (Cell | null)[][] = [
    line('Аналитика экранов', {
      fontWeight: 'bold',
      fontSize: 16,
      textColor: INK,
    }),
    line('Демо-данные: показы, время работы и связь', {
      fontWeight: 'bold',
      textColor: '#B26A00',
    }),
    ...subtitle.map((s) => line(s, { textColor: MUTED })),
    [],
    total('Экранов', numberCell(totals.screens)),
    total('Онлайн', numberCell(totals.online)),
    total('Показы', numberCell(totals.plays)),
    total('Время рекламы', hoursCell(totals.adSeconds)),
    total('Время работы', hoursCell(totals.operating)),
    [],
    COLUMNS.map(({ header }) => ({
      ...boxed,
      type: String,
      value: header,
      fontWeight: 'bold' as const,
      textColor: '#FFFFFF',
      backgroundColor: INK,
      wrap: true,
    })),
    ...rows.flatMap((r) => [
      [
        textCell(r.name, bold),
        textCell(r.code, bold),
        textCell(r.place, bold),
        textCell(SCREEN_STATE[r.state].label, bold),
        textCell('Всего', bold),
        textCell('', bold),
        { ...numberCell(r.plays), ...bold },
        { ...hoursCell(r.adSeconds), ...bold },
        { ...hoursCell(r.operating), ...bold },
      ],
      ...r.lines.map((l): (Cell | null)[] => [
        null,
        null,
        null,
        null,
        textCell(l.name),
        numberCell(l.duration),
        numberCell(l.plays),
        hoursCell(l.seconds),
        null,
      ]),
    ]),
  ]

  return writeExcelFile(
    sheet,
    {
      sheet: 'Аналитика',
      columns: COLUMNS.map(({ width }) => ({ width })),
      orientation: 'landscape',
      showGridLines: false,
    },
    { fontFamily: 'Calibri', fontSize: 11 },
  ).toBuffer()
}
