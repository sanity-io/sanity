import {type SanityClient} from '@sanity/client'
import {useEffect, useMemo, useState} from 'react'
import {useObservable} from 'react-rx'
import {
  asyncScheduler,
  BehaviorSubject,
  catchError,
  combineLatest,
  distinctUntilChanged,
  forkJoin,
  map,
  mergeMap,
  type Observable,
  of,
  startWith,
  switchMap,
  throttleTime,
  timer,
} from 'rxjs'
import {useClient} from 'sanity'

import {
  type Conditions,
  DEMO_API_VERSION,
  DEMO_LISTEN_FILTER,
  DEMO_QUERY,
  type DemoResult,
  VARIANT_DEFINITIONS_QUERY,
  type VariantDefinition,
} from './query'

export type DemoState =
  | {status: 'loading'}
  | {status: 'error'; error: string}
  | {status: 'ready'; base: DemoResult; variant: DemoResult | undefined}

const LOADING: DemoState = {status: 'loading'}

/**
 * Emits once the listener is connected and again after every change to the landing page or a
 * product, variant versions included (`includeAllVersions`).
 */
function documentChanges(client: SanityClient): Observable<unknown> {
  return client
    .listen(
      DEMO_LISTEN_FILTER,
      {},
      {
        events: ['welcome', 'mutation', 'reconnect'],
        includeResult: false,
        includeAllVersions: true,
        visibility: 'query',
        tag: 'variants-query-demo.listen',
      },
    )
    .pipe(
      throttleTime(500, asyncScheduler, {leading: true, trailing: true}),
      // Events are not guaranteed to arrive with `visibility: query`; give the change a moment
      // to become visible to queries before fetching.
      mergeMap((event) =>
        event.type === 'mutation' && event.visibility !== 'query' ? timer(1200) : of(event),
      ),
    )
}

function fetchResults(
  client: SanityClient,
  conditions: Conditions | undefined,
): Observable<[DemoResult, DemoResult | undefined]> {
  // Drafts, so variant content edited in the Studio shows up before it is published.
  const options = {perspective: 'drafts', tag: 'variants-query-demo'} as const
  return forkJoin([
    client.observable.fetch<DemoResult>(DEMO_QUERY, {}, options),
    conditions
      ? client.observable.fetch<DemoResult>(DEMO_QUERY, {}, {...options, variant: conditions})
      : of(undefined),
  ])
}

/**
 * Runs the demo query without and with `conditions`, and again whenever the documents change.
 * The observable outlives condition changes, so the previous results stay on screen until the
 * new ones arrive instead of dropping back to the loading state.
 */
export function useDemoResults(conditions: Conditions | undefined): DemoState {
  const client = useClient({apiVersion: DEMO_API_VERSION})
  const [conditions$] = useState(() => new BehaviorSubject(conditions))

  useEffect(() => {
    conditions$.next(conditions)
  }, [conditions$, conditions])

  const state$ = useMemo(() => {
    const distinctConditions$ = conditions$.pipe(
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
    )
    return combineLatest([distinctConditions$, documentChanges(client)]).pipe(
      switchMap(([requestConditions]) =>
        fetchResults(client, requestConditions).pipe(
          map(([base, variant]): DemoState => ({status: 'ready', base, variant})),
          catchError((error: unknown) =>
            of<DemoState>({
              status: 'error',
              error: error instanceof Error ? error.message : String(error),
            }),
          ),
        ),
      ),
      startWith(LOADING),
    )
  }, [client, conditions$])

  return useObservable(state$, LOADING)
}

export function useVariantDefinitions(): VariantDefinition[] | undefined {
  const client = useClient({apiVersion: DEMO_API_VERSION})
  const definitions$ = useMemo(
    () =>
      client.observable
        .fetch<VariantDefinition[]>(
          VARIANT_DEFINITIONS_QUERY,
          {},
          {perspective: 'raw', tag: 'variants-query-demo.definitions'},
        )
        .pipe(catchError(() => of([]))),
    [client],
  )
  return useObservable(definitions$, undefined)
}
