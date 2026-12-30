import {firstValueFrom, fromEvent, map, merge, type Observable, throwError, timeout} from 'rxjs'

export interface WaitOptions<T> {
  signal: AbortSignal
  timeoutMs: number
  /** What to do when time is up. */
  onTimeout: () => Observable<T>
}

/**
 * The first value, unless the caller cancels or time is up. A stream of the document store may stay
 * silent forever, for example while the browser is offline.
 *
 * @internal
 */
export const waitFor = <T>(
  source$: Observable<T>,
  {signal, timeoutMs, onTimeout}: WaitOptions<T>,
): Promise<T> => {
  if (signal.aborted) return Promise.reject(signal.reason)
  const aborted$ = fromEvent(signal, 'abort').pipe(
    map((): never => {
      throw signal.reason
    }),
  )
  return firstValueFrom(merge(source$, aborted$).pipe(timeout({first: timeoutMs, with: onTimeout})))
}

/** @internal */
export const failWith = (createError: () => Error) => () => throwError(createError)
