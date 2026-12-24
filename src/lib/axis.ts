/** Деления оси от нуля: круглый шаг, последнее деление не ниже максимума. */
export function axisTicks(max: number): number[] {
  if (max <= 0) return [0, 1]
  const rough = max / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const nice = [1, 2, 2.5, 5, 10].find((n) => n * power >= rough) ?? 10
  // Показы считают штуками: дробных делений не бывает.
  const step = Math.max(1, Math.ceil(nice * power))
  return Array.from({ length: Math.ceil(max / step) + 1 }, (_, i) => i * step)
}

/** «15 тыс.» — коротко, чтобы подпись помещалась слева от графика. */
export const shortNumber = (n: number) =>
  n >= 1000
    ? `${(n / 1000).toLocaleString('ru-RU', { maximumFractionDigits: 1 })} тыс.`
    : String(n)
