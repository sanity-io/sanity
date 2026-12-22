import {type QueryParams, type SanityClient, type StackablePerspective} from '@sanity/client'
import {type DocumentSystem, type PrepareViewOptions, type SanityDocument} from '@sanity/types'
import {combineLatest, type Observable, of} from 'rxjs'
import {distinctUntilChanged, map} from 'rxjs/operators'

import {
  createGlobalListenerStore,
  type GlobalListenerStore,
} from '../store/globalListener/createGlobalListenerStore'
import {isRecord} from '../util/isRecord'
import {
  createDocumentStackAvailabilityObserver,
  createPreviewAvailabilityObserver,
} from './availability'
import {DOCUMENT_SYSTEM_FIELD} from './constants'
import {createObserveDocument, type ObserveDocumentAPIConfig} from './createObserveDocument'
import {createPathObserver} from './createPathObserver'
import {createPreviewObserver} from './createPreviewObserver'
import {createDocumentIdSetObserver, type DocumentIdSetObserverState} from './liveDocumentIdSet'
import {createObserveDocumentCount} from './observeDocumentCount'
import {createObserveFields} from './observeFields'
import {createObserveVersionDocumentIds} from './observeVersionDocumentIds'
import {
  type ApiConfig,
  type DocumentStackAvailability,
  type DraftsModelDocumentAvailability,
  type ObservePathsFn,
  type PreparedSnapshot,
  type Previewable,
  type PreviewableType,
} from './types'

/**
 * @hidden
 * @beta */
export type ObserveForPreviewFn = (
  value: Previewable,
  type: PreviewableType,
  options?: {
    viewOptions?: PrepareViewOptions
    perspective?: StackablePerspective[]
    /**
     * The selected editing variant as a bare variant id. When set, preview values are resolved as
     * seen through that variant, on top of the given perspective.
     */
    variant?: string
    apiConfig?: ApiConfig
  },
) => Observable<PreparedSnapshot>

/**
 * The document preview store supports subscribing to content for previewing purposes.
 * Documents observed by this store will be kept in sync and receive real-time updates from all collaborators,
 * but has no support for optimistic updates, so any local edits will require a server round-trip before becoming visible,
 * which means this store is less suitable for real-time editing scenarios.
 *
 * @hidden
 * @beta */
export interface DocumentPreviewStore {
  observePaths: ObservePathsFn
  observeForPreview: ObserveForPreviewFn
  observeDocumentTypeFromId: (
    id: string,
    apiConfig?: ApiConfig,
    perspective?: StackablePerspective[],
    variant?: string,
  ) => Observable<string | undefined>
  observeDocumentSystemFromId: (
    id: string,
    apiConfig?: ApiConfig,
    perspective?: StackablePerspective[],
    variant?: string,
  ) => Observable<DocumentSystem | undefined>

  /**
   * Observes whether the draft, the published document and, when `options.version` is given, that
   * release version of a document exist and can be read by the current user. Pass any id of the
   * document; the draft and published ids are derived from it.
   *
   * Only availability is observed, not the documents' content.
   */
  observeDocumentPairAvailability: (
    id: string,
    options?: {version?: string},
  ) => Observable<DraftsModelDocumentAvailability>

  /**
   * Observes whether each document in a perspective stack exists and can be read by the current
   * user, in the order of the stack. Pass any id of the document; the id for each perspective is
   * derived from it.
   *
   * Only availability is observed, not the documents' content.
   */
  observeDocumentStackAvailability: (
    id: string,
    perspectiveStack: StackablePerspective[],
  ) => Observable<DocumentStackAvailability[]>

  /**
   * Observes the ids of the documents that match the given GROQ filter. The ids are returned in
   * ascending order, and a new array is pushed to subscribers whenever a document appears in or
   * disappears from the set. The query runs once, and again after the listener reconnects; in
   * between, the set is patched from the `appear` and `disappear` transitions of the listener's
   * events. Changes to a document that keep it in the set are not pushed.
   *
   * Every subscription opens its own real-time listener with the filter, instead of sharing the
   * Studio's listener, so subscribe to as few sets as you can. To follow the versions of one
   * document, use `observeVersionDocumentIds`, which shares the Studio's listener.
   *
   * The set includes the ids of drafts and release versions that match the filter, not only
   * published ids.
   *
   * @param filter - A groq filter to use for the document set
   * @param params - Parameters to use with the groq filter
   * @param options - Options for the observer
   */
  observeDocumentIdSet: (
    filter: string,
    params?: QueryParams,
    options?: {
      /**
       * Where to insert new items into the set. Defaults to 'sorted' which is based on the lexicographic order of the id
       */
      insert?: 'sorted' | 'prepend' | 'append'
      apiVersion?: string
    },
  ) => Observable<DocumentIdSetObserverState>

  /**
   * Observes the set of version and variant document ids that exist for a given
   * document group id.
   *
   * Unlike `observeDocumentIdSet`, this does not open a dedicated
   * real-time listener for each published id. Instead, it is driven by the
   * shared global listener and batches the discovery queries for all observed
   * document group ids into a single combined query, returning the ids in
   * ascending order.
   */
  observeVersionDocumentIds: (publishedId: string) => Observable<string[]>

  /**
   * Observes the number of documents of a given schema type under a given perspective. Pass
   * `variant` to count as seen through that editing variant, on top of the given perspective.
   *
   * The count is queried again after mutations to any document, at most once per throttle
   * window, since the listener's events cannot tell which counts they change.
   */
  observeDocumentCount: (
    type: string,
    perspective: StackablePerspective[],
    options?: {tag?: string; variant?: string},
  ) => Observable<number>

  /**
   * Observes the complete document with the given id, or `undefined` when it does not exist or
   * cannot be read by the current user. The id is used as is: pass `drafts.<id>` or
   * `versions.<release>.<id>` to observe a draft or a release version.
   *
   * The whole document is fetched and kept in memory, and every mutation to it is applied as it
   * arrives on the Studio's listener. When you only need a few fields, `observePaths` fetches
   * less. Subscribers to the same id share one fetch and one copy of the document.
   */
  observeDocument: (id: string) => Observable<SanityDocument | undefined>

  /**
   * Observes the complete documents with the given ids, in the order of `ids`. Each document is
   * observed as `observeDocument` observes it, and an empty `ids` array emits an empty array.
   */
  observeDocuments: (ids: string[]) => Observable<(SanityDocument | undefined)[]>

  /**
   * @deprecated Use `observeDocumentPairAvailability` instead.
   */
  unstable_observeDocumentPairAvailability: (
    id: string,
    options?: {version?: string},
  ) => Observable<DraftsModelDocumentAvailability>

  /**
   * @deprecated Use `observeDocumentStackAvailability` instead.
   */
  unstable_observeDocumentStackAvailability: (
    id: string,
    perspectiveStack: StackablePerspective[],
  ) => Observable<DocumentStackAvailability[]>

  /**
   * @deprecated Use `observeDocumentIdSet` instead.
   */
  unstable_observeDocumentIdSet: (
    filter: string,
    params?: QueryParams,
    options?: {
      insert?: 'sorted' | 'prepend' | 'append'
      apiVersion?: string
    },
  ) => Observable<DocumentIdSetObserverState>

  /**
   * @deprecated Use `observeVersionDocumentIds` instead.
   */
  unstable_observeVersionDocumentIds: (publishedId: string) => Observable<string[]>

  /**
   * @deprecated Use `observeDocumentCount` instead.
   */
  unstable_observeDocumentCount: (
    type: string,
    perspective: StackablePerspective[],
    options?: {tag?: string; variant?: string},
  ) => Observable<number>

  /**
   * @deprecated Use `observeDocument` instead. A `clientConfig` naming another dataset or project
   * only changes where the document is fetched from: its live updates still come from the Studio's
   * own dataset.
   */
  unstable_observeDocument: (
    id: string,
    clientConfig?: ObserveDocumentAPIConfig,
  ) => Observable<SanityDocument | undefined>

  /**
   * @deprecated Use `observeDocuments` instead. `clientConfig` has never been applied.
   */
  unstable_observeDocuments: (
    ids: string[],
    clientConfig?: ObserveDocumentAPIConfig,
  ) => Observable<(SanityDocument | undefined)[]>
}

/** @internal */
export interface DocumentPreviewStoreOptions {
  client: SanityClient
  /**
   * The listener that keeps previews up to date. Pass the workspace's to share its connection
   * with the rest of the Studio; when left out, the store opens a listener of its own.
   */
  globalListenerStore?: GlobalListenerStore
}

/** @internal */
export function createDocumentPreviewStore({
  client,
  globalListenerStore = createGlobalListenerStore({client}),
}: DocumentPreviewStoreOptions): DocumentPreviewStore {
  const versionedClient = client.withConfig({apiVersion: '2025-02-19'})
  const {globalListener, invalidationChannel} = globalListenerStore

  const observeDocumentWithConfig = createObserveDocument({
    client: versionedClient,
    mutationChannel: globalListener,
  })
  const observeDocument = (id: string) => observeDocumentWithConfig(id)
  const observeDocuments = (ids: string[]) =>
    ids.length === 0 ? of([]) : combineLatest(ids.map((id) => observeDocument(id)))
  const observeFields = createObserveFields({client: versionedClient, invalidationChannel})
  const observePaths = createPathObserver({observeFields})

  function observeDocumentTypeFromId(
    id: string,
    apiConfig?: ApiConfig,
    perspective?: StackablePerspective[],
    variant?: string,
  ): Observable<string | undefined> {
    return observePaths(
      {_type: 'reference', _ref: id},
      ['_type'],
      apiConfig,
      perspective,
      variant,
    ).pipe(
      map((res) => (isRecord(res) && typeof res._type === 'string' ? res._type : undefined)),
      distinctUntilChanged(),
    )
  }
  function observeDocumentSystemFromId(
    id: string,
    apiConfig?: ApiConfig,
    perspective?: StackablePerspective[],
    variant?: string,
    // TODO: This shouldn't be undefined once the documents are migrated.
  ): Observable<DocumentSystem | undefined> {
    return observePaths(
      {_type: 'reference', _ref: id},
      [DOCUMENT_SYSTEM_FIELD],
      apiConfig,
      perspective,
      variant,
    ).pipe(
      map((res) =>
        isRecord(res) && isRecord(res[DOCUMENT_SYSTEM_FIELD])
          ? (res[DOCUMENT_SYSTEM_FIELD] as unknown as DocumentSystem)
          : undefined,
      ),
      distinctUntilChanged(),
    )
  }

  const observeDocumentIdSet = createDocumentIdSetObserver(versionedClient)

  const observeVersionDocumentIds = createObserveVersionDocumentIds({
    client: versionedClient,
    invalidationChannel,
  })

  const observeDocumentCount = createObserveDocumentCount({
    client: versionedClient,
    invalidationChannel,
  })

  const observeForPreview = createPreviewObserver({observeDocumentTypeFromId, observePaths})

  const observeDocumentStackAvailability = createDocumentStackAvailabilityObserver(
    versionedClient,
    observePaths,
  )
  const observeDocumentPairAvailability = createPreviewAvailabilityObserver(
    versionedClient,
    observePaths,
  )

  return {
    observePaths,
    observeForPreview,
    observeDocumentTypeFromId,
    observeDocumentSystemFromId,
    observeDocumentIdSet,
    observeVersionDocumentIds,
    observeDocumentCount,
    observeDocument,
    observeDocuments,
    observeDocumentPairAvailability,
    observeDocumentStackAvailability,
    // oxlint-disable no-deprecated -- the deprecated aliases are defined here
    unstable_observeDocumentIdSet: observeDocumentIdSet,
    unstable_observeVersionDocumentIds: observeVersionDocumentIds,
    unstable_observeDocumentCount: observeDocumentCount,
    unstable_observeDocument: observeDocumentWithConfig,
    unstable_observeDocuments: observeDocuments,
    unstable_observeDocumentPairAvailability: observeDocumentPairAvailability,
    unstable_observeDocumentStackAvailability: observeDocumentStackAvailability,
    // oxlint-enable no-deprecated
  }
}
