// Rule 8: anything the studio fakes lives in this folder and carries a flag. The UI renders a
// "Mocked" chip wherever it shows a value made with `mocked()`, through <MockedChip>.

export interface Mocked<T> {
  value: T
  mocked: true
  /** What is faked and what the real source will be. */
  note: string
}

export function mocked<T>(value: T, note: string): Mocked<T> {
  return {value, mocked: true, note}
}

export function isMocked(value: unknown): value is Mocked<unknown> {
  return (
    typeof value === 'object' && value !== null && (value as {mocked?: unknown}).mocked === true
  )
}
