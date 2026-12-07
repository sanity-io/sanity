import {type SanityClient} from '@sanity/client'
import {type Dispatch} from 'react'
import {catchError, concatWith, merge, type Observable, of, scan, shareReplay, Subject} from 'rxjs'
import {map, startWith} from 'rxjs/operators'

import {listenQuery} from '../../store/document/listenQuery'
import {VARIANT_DOCUMENTS_PATH, VARIANT_DOCUMENT_TYPE} from './constants'
import {variantStoreReducer, type VariantStoreAction, type VariantStoreState} from './reducer'

const SORT_FIELD = '_createdAt'
const SORT_ORDER = 'desc'
// Newest variants first
const QUERY_SORT_ORDER = `order(${SORT_FIELD} ${SORT_ORDER})`
const QUERY_FILTER = `_type=="${VARIANT_DOCUMENT_TYPE}" && _id in path("${VARIANT_DOCUMENTS_PATH}.*")`
const QUERY_PROJECTION = `{
  _id,
  _type,
  _rev,
  _createdAt,
  _updatedAt,
  name,
  conditions,
  "priority": coalesce(priority, 0),
  metadata,
}`

const QUERY = `*[${QUERY_FILTER}] ${QUERY_PROJECTION} | ${QUERY_SORT_ORDER}`

/**
 * Design Studio only: main stores conditions as a keyed list (sanity#16464), this fork reads them as an
 * object. Definitions saved by newer studios share the dataset, so turn a list back into an object.
 */
function withObjectConditions<T extends {conditions?: unknown}>(variant: T): T {
  const {conditions} = variant
  if (!Array.isArray(conditions)) return variant
  const out: Record<string, string> = {}
  for (const item of conditions as {name?: unknown; value?: unknown}[]) {
    if (typeof item?.name === 'string' && typeof item.value === 'string') out[item.name] = item.value
  }
  return {...variant, conditions: out}
}

const INITIAL_STATE: VariantStoreState = {
  variants: new Map(),
  state: 'initialising' as const,
}

export interface VariantStore {
  state$: Observable<VariantStoreState>
  /**
   * What `state$` emits first; hooks render it until the subscription started on commit emits.
   */
  initialState: VariantStoreState
  dispatch: Dispatch<VariantStoreAction>
}

/**
 * The variants store is initialised lazily when first subscribed to. Upon subscription, it will
 * fetch a list of variants and create a listener to keep the locally held state fresh.
 *
 * The store is not disposed of when all subscriptions are closed. After it has been initialised,
 * it will keep listening for the duration of the app's lifecycle. Subsequent subscriptions will be
 * given the latest state upon subscription.
 */
export function createVariantsStore(context: {
  client: SanityClient
  enabled: boolean
}): VariantStore {
  const {client, enabled} = context

  if (!enabled) {
    const disabledState: VariantStoreState = {
      variants: new Map(),
      state: 'loaded' as const,
    }

    return {
      state$: of(disabledState),
      initialState: disabledState,
      dispatch: () => {
        // noop
      },
    }
  }

  const dispatch$ = new Subject<VariantStoreAction>()

  function dispatch(action: VariantStoreAction): void {
    dispatch$.next(action)
  }

  const listFetch$ = of<VariantStoreAction>({
    type: 'LOADING_STATE_CHANGED',
    payload: {
      loading: true,
      error: undefined,
    },
  }).pipe(
    concatWith(
      listenQuery(client, QUERY, {}, {tag: 'variants.listen'}).pipe(
        map(
          (variants): VariantStoreAction => ({
            type: 'FETCH_SUCCEEDED',
            payload: (variants ?? []).map(withObjectConditions),
          }),
        ),
      ),
    ),

    catchError((error) =>
      of<VariantStoreAction>({
        type: 'LOADING_STATE_CHANGED',
        payload: {
          loading: false,
          error,
        },
      }),
    ),
  )

  const state$ = merge(listFetch$, dispatch$).pipe(
    scan((state, action) => variantStoreReducer(state, action), INITIAL_STATE),
    startWith(INITIAL_STATE),
    shareReplay(1),
  )

  return {
    state$,
    initialState: INITIAL_STATE,
    dispatch,
  }
}
