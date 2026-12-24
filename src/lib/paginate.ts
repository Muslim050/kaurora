/** Строки страницы. Номер за краем поджимается: пустой страницы не бывает. */
export function paginate<T>(rows: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const current = Math.min(Math.max(1, page), pages)
  return {
    rows: rows.slice((current - 1) * size, current * size),
    page: current,
    pages,
  }
}

/** Номера для листания: до семи — все, дальше края и соседи; null — пропуск. */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const all = Array.from({ length: pages }, (_, i) => i + 1)
  if (pages <= 7) return all
  const shown = all.filter(
    (n) => n === 1 || n === pages || Math.abs(n - page) <= 1,
  )
  return shown.flatMap((n, i) => {
    const gap = n - (shown[i - 1] ?? 0)
    return gap === 1 ? [n] : gap === 2 ? [n - 1, n] : [null, n]
  })
}
