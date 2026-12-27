import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import {type Observable, of, shareReplay, Subject, Subscription} from 'rxjs'

import {createEventsObservable} from './createEventsObservable'
import {fetchDocumentVariantType} from './fetchDocumentVariantType'
import {getDocumentChanges} from './getDocumentChanges'
import {getExpandEvents} from './getExpandEvents'
import {getInitialFetchEvents} from './getInitialFetchEvents'
import {getRemoteTransactionsSubscription} from './getRemoteTransactionsSubscription'
import {type EventsStoreRevision} from './types'

interface EventsStoreOptions {
  client: SanityClient
  documentId: string | undefined
  documentType: string
  isLiveEdit: boolean
}

const IDLE_EVENTS = {events: [], nextCursor: '', loading: false, error: null}

/**
 * Idle store used when there is no document to observe (e.g. a missing variant with no
 * creatable target). No events, translog, or history requests are made.
 */
function createIdleEventsStore() {
  const eventsObservable$ = of(IDLE_EVENTS)
  return {
    eventsObservable$,
    documentVariantType$: of(undefined),
    getDocumentChanges: () => of({diff: null, loading: false, error: null}),
    handleExpandEvent: async () => {},
    loadMoreEvents: () => {},
    reloadEvents: () => {},
    remoteTransactionsListener: () => new Subscription(),
  }
}

/**
 * Creates the (non-React) events store for a document variant, wiring together:
 * - `fetchDocumentVariantType`: whether the document is a published, draft or release
 *   document, fetched from `_system` for `versions.` ids (variant documents carry that id shape
 *   whatever their bundle is),
 * - `getInitialFetchEvents`: fetching/paginating events + synthesizing edit events,
 * - `getExpandEvents`: on-demand expansion of publish/delete events,
 * - `getRemoteTransactionsSubscription`: real-time remote mutations (append or trigger refetch),
 * - `createEventsObservable`: merge, sort and per-variant post-processing.
 *
 * The variant type is fetched once and shared: `eventsObservable$` does not emit until it is known.
 * It is read again from the document when the listener sees it created, and the pipeline restarts
 * if it changed.
 *
 * When `documentId` is missing, returns an idle store (`events: []`, `loading: false`) and does
 * not subscribe to the document pair or hit the events/history APIs.
 *
 * Returns:
 * - `eventsObservable$`: the final `{events, nextCursor, loading, error}` stream for the UI.
 * - `documentVariantType$`: the variant type the events are loaded as.
 * - `getDocumentChanges(revision$, since$)`: annotated diff stream between two revisions.
 * - `handleExpandEvent`, `loadMoreEvents`, `reloadEvents`: imperative actions.
 * - `remoteTransactionsListener`: call to activate the remote listener; returns the subscription
 *   (the caller owns unsubscription — `useEventsStore` ties it to the component lifecycle).
 *
 * If you want to use this in a React component, use `useEventsStore` instead.
 */
export function createEventsStore({
  client,
  documentId,
  documentType,
  isLiveEdit,
}: EventsStoreOptions) {
  if (!documentId) {
    return createIdleEventsStore()
  }

  const createdDocument$ = new Subject<SanityDocument>()
  const documentVariantType$ = fetchDocumentVariantType({
    client,
    documentId,
    createdDocument$,
  }).pipe(shareReplay(1))

  const initialEvents = getInitialFetchEvents({client, documentId, documentVariantType$})
  const {expandedEvents$, handleExpandEvent} = getExpandEvents({client, documentId})
  const {remoteEdits$, remoteTransactions$, subscribe} = getRemoteTransactionsSubscription({
    client,
    documentId,
    documentType,
    documentVariantType$,
    isLiveEdit,
    onRefetch: initialEvents.reloadEvents,
    onDocumentCreated: (document) => createdDocument$.next(document),
  })
  const eventsObservable$ = createEventsObservable({
    documentVariantType$,
    events$: initialEvents.events$,
    remoteEdits$,
    expandedEvents$,
  })

  return {
    eventsObservable$,
    documentVariantType$,
    getDocumentChanges: (
      revision$: Observable<EventsStoreRevision | null>,
      since$: Observable<EventsStoreRevision | null>,
    ) => {
      return getDocumentChanges({
        client,
        eventsObservable$: eventsObservable$,
        documentId,
        remoteTransactions$,
        to$: revision$,
        since$: since$,
      })
    },
    handleExpandEvent: handleExpandEvent,
    loadMoreEvents: initialEvents.loadMore,
    reloadEvents: initialEvents.reloadEvents,
    remoteTransactionsListener: subscribe,
  }
}
