import {useMemo} from 'react'
import {useObservable} from 'react-rx'
import {defer, map, type Observable, of, tap} from 'rxjs'
import {startWith} from 'rxjs/operators'
import {type ObjectSchemaType} from 'sanity'

import {useDocumentPreviewStore, useDocumentStore} from '../core/store/datastores'
import {observeDocumentLocations} from './observeDocumentLocations'
import {
  type DocumentLocationResolver,
  type DocumentLocationResolvers,
  type DocumentLocationsState,
  type DocumentLocationsStatus,
} from './types'
import {usePresentationPerspectiveStack} from './usePresentationPerspectiveStack'
import {usePresentationVariant} from './usePresentationVariant'

const INITIAL_STATE: DocumentLocationsState = {locations: []}

type DocumentLocationsResult = {
  state: DocumentLocationsState
  status: DocumentLocationsStatus
}

/**
 * Only a subscription that has never seen `source$` emit starts out with `initial`. The same
 * observable is unsubscribed and subscribed again without a remount when the tool is hidden and
 * shown inside an `<Activity>` boundary (`reactActivityMode`); `useObservable` keeps the last
 * value across that, and re-emitting the initial status would flash "Resolving locations..." over
 * locations that are already known.
 */
function startWithUntilEmitted<T>(source$: Observable<T>, initial: T): Observable<T> {
  let hasEmitted = false
  const emitted$ = source$.pipe(
    tap(() => {
      hasEmitted = true
    }),
  )
  return defer(() => (hasEmitted ? emitted$ : emitted$.pipe(startWith(initial))))
}

export function useDocumentLocations(props: {
  id: string
  version: string | undefined
  resolvers?: DocumentLocationResolver | DocumentLocationResolvers
  type: ObjectSchemaType
}): {
  state: DocumentLocationsState
  status: DocumentLocationsStatus
} {
  const {id, resolvers, type, version} = props
  const documentStore = useDocumentStore()
  const documentPreviewStore = useDocumentPreviewStore()

  const perspectiveStack = usePresentationPerspectiveStack()
  const variant = usePresentationVariant()

  const result = useMemo(
    () =>
      observeDocumentLocations({
        id,
        type,
        version,
        resolvers,
        perspectiveStack,
        variant,
        documentStore,
        documentPreviewStore,
      }),
    [documentStore, documentPreviewStore, id, resolvers, type, version, perspectiveStack, variant],
  )

  const hasResolver = result !== undefined
  const initialResult = useMemo(
    (): DocumentLocationsResult => ({
      state: INITIAL_STATE,
      status: hasResolver ? 'resolving' : 'empty',
    }),
    [hasResolver],
  )

  const locationsResult$ = useMemo(() => {
    if (!result) return of(initialResult)

    return startWithUntilEmitted(
      result.pipe(
        map((state): DocumentLocationsResult => ({
          state: state || INITIAL_STATE,
          status: state ? 'resolved' : 'empty',
        })),
      ),
      initialResult,
    )
  }, [result, initialResult])

  const {state, status} = useObservable(locationsResult$, initialResult)

  return {
    state,
    status,
  }
}
