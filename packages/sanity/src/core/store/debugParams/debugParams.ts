import {concat, fromEvent, of} from 'rxjs'
import {distinctUntilChanged, map, share} from 'rxjs/operators'

const DEBUG_PREFIX = '_debug_'

// One listener for the life of the page. The stores reading these params release their
// subscriptions on a delay, which must not reach `window`: in tests it can land after the
// environment that provided `window` has been torn down.
const hashchange$ =
  typeof window === 'undefined'
    ? of({})
    : fromEvent(window, 'hashchange').pipe(share({resetOnRefCountZero: false}))

export const debugParams$ = concat(of(0), hashchange$).pipe(
  map(() => (typeof document === 'undefined' ? '#' : document.location.hash)),
  distinctUntilChanged(),
  map((hash) =>
    hash
      .slice(1)
      .split(';')
      .filter((p) => p.toLowerCase().startsWith(DEBUG_PREFIX))
      .map((param) => param.slice(DEBUG_PREFIX.length)),
  ),
)

export const debugRolesParam$ = debugParams$.pipe(
  map((args) => args.find((arg) => arg.startsWith('roles='))),
  map(
    (arg) =>
      arg
        ?.split('roles=')[1]
        .split(',')
        .map((r) => r.trim()) || [],
  ),
)
