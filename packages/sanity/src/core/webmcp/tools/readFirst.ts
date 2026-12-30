import {type Observable, of} from 'rxjs'

import {waitFor} from '../documents/waitFor'

interface ReadFirstOptions<TFallback> {
  signal: AbortSignal
  timeoutMs: number
  /** Returned when nothing arrives in time. */
  fallback: TFallback
}

/**
 * The first value of an observable, or `fallback`. For parts of a result that the call can do
 * without.
 *
 * @internal
 */
export const readFirst = <TValue, TFallback>(
  source$: Observable<TValue>,
  {signal, timeoutMs, fallback}: ReadFirstOptions<TFallback>,
): Promise<TValue | TFallback> =>
  waitFor<TValue | TFallback>(source$, {signal, timeoutMs, onTimeout: () => of(fallback)})
