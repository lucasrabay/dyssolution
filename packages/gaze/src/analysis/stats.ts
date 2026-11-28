// Small descriptive statistics. Each returns null when it is undefined for the
// input, so callers can show "no data" instead of a misleading zero or NaN.

export function mean(values: readonly number[]): number | null {
  if (values.length === 0) return null
  let sum = 0
  for (const v of values) sum += v
  return sum / values.length
}

export function median(values: readonly number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/** Sample standard deviation (n - 1). */
export function sampleSd(values: readonly number[]): number | null {
  if (values.length < 2) return null
  const m = mean(values) as number
  let ss = 0
  for (const v of values) ss += (v - m) * (v - m)
  return Math.sqrt(ss / (values.length - 1))
}

export function rms(values: readonly number[]): number | null {
  if (values.length === 0) return null
  let ss = 0
  for (const v of values) ss += v * v
  return Math.sqrt(ss / values.length)
}
