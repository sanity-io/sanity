import {type ObjectSchemaType, type SanityDocument} from '@sanity/types'
import {useMemo} from 'react'
import {useSyncObservable} from 'react-rx'
import {catchError, defer, map, of} from 'rxjs'
import {usePerspective} from 'sanity'

import {useSchema} from '../../../core/hooks/useSchema'
import {useTargetDocumentState} from '../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../core/perspective/getDefaultVariant'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {useHistoryStore} from '../../../core/store/datastores'
import {type EventsStore, isNonSelectableTerminalEvent} from '../../../core/store/events/types'
import {useEventsStore} from '../../../core/store/events/useEventsStore'
import {getDraftId, getPublishedId, getVersionId} from '../../../core/util/draftUtils'
import {getTargetDocument} from '../../../core/util/getTargetDocument'
import {type PaneRouterContextValue} from '../../components/paneRouter/types'
import {type HistoryStoreProps} from './types'

interface DocumentHistory {
  eventsStore: EventsStore
  historyStore: HistoryStoreProps
  /** What a deleted document shows, and what restoring it brings back. */
  lastRevisionDocument: SanityDocument | null
}

/**
 * Loads the events of the document the pane shows and maps them to the history store props.
 *
 * Call it inside `DocumentPerspectiveProvider`: the perspective it opens for the `scheduledDraft`
 * and `historyVersion` params decides which document the events are loaded for.
 */
export function useDocumentHistory({
  documentId,
  documentType,
  params,
}: {
  documentId: string
  documentType: string
  params: NonNullable<PaneRouterContextValue['params']>
}): DocumentHistory {
  const schema = useSchema()
  const schemaType = schema.get(documentType) as ObjectSchemaType | undefined
  const liveEdit = Boolean(schemaType?.liveEdit)

  const {selectedPerspectiveName, selectedPerspective, selectedVariants} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {versions, loading: versionsLoading} = useDocumentVersions({
    documentId: getPublishedId(documentId),
  })
  const targetDocumentState = useTargetDocumentState(getPublishedId(documentId))
  const draftVersion = getTargetDocument({
    bundle: 'drafts',
    variant: selectedVariant?._id,
    documentVersions: versions,
  })

  const showingPublishedOnDraft = liveEdit && selectedPerspective === 'drafts' && !draftVersion
  const {rev, since} = params
  const eventsDocumentId = useMemo(() => {
    if (showingPublishedOnDraft) {
      return getPublishedId(documentId)
    }
    // Variant targets: events must be fetched for the variant document itself. Its id cannot be
    // derived from the perspective name — the bundle segment is an opaque scope hash — so it
    // comes from the resolved target stub. (In `variant-missing`/`resolving` states the pane
    // shows the base document, so the perspective-derived ids below correctly apply.)
    if (
      targetDocumentState.status === 'ready' &&
      targetDocumentState.variant !== undefined &&
      targetDocumentState.targetDocument
    ) {
      return targetDocumentState.targetDocument._id
    }
    if (targetDocumentState.status === 'variant-missing') {
      // Creatable targets (e.g. viewing published on a draft perspective) use the id of the
      // document that will be created on edit. Otherwise there is no document to fetch events
      // for — `useEventsStore` idles with an empty list.
      // TODO: Find a way to get the id of the variant when the document is missing.
      // This will allow us to show the history for deleted documents.
      return targetDocumentState.creatableTarget?.id
    }
    if (typeof selectedPerspectiveName === 'undefined') {
      return getDraftId(documentId)
    }
    if (selectedPerspectiveName === 'published') {
      return getPublishedId(documentId)
    }
    if (selectedPerspectiveName.length !== 0) {
      return getVersionId(documentId, selectedPerspectiveName)
    }
    return documentId
  }, [selectedPerspectiveName, documentId, showingPublishedOnDraft, targetDocumentState])

  const eventsStore = useEventsStore({documentId: eventsDocumentId, documentType, rev, since})

  const historyStore = useMemo(
    () => ({
      error: eventsStore.error,
      revisionId: eventsStore.revision?.revisionId || null,
      onOlderRevision: Boolean(rev && !eventsStore.revision?.loading),
      revisionDocument: eventsStore.revision?.document || null,
      sinceDocument: eventsStore.sinceRevision?.document || null,
      ready: !eventsStore.loading,
      isPristine: Boolean(eventsStore.events.length === 0),
      lastNonDeletedRevId: eventsStore.lastNonDeletedRevId,
    }),
    [eventsStore, rev],
  )

  // After a deletion the events resolve to no revision, so that Review Changes does not compare with
  // a discarded draft. The events cannot tell the last revision either: a delete event replaces the
  // edit it shares its id with. Load it the way the restore does.
  const [newestEvent] = eventsStore.events
  const isDeleted =
    !versionsLoading &&
    versions.length === 0 &&
    Boolean(newestEvent && isNonSelectableTerminalEvent(newestEvent))
  const {getDocumentAtRevision} = useHistoryStore()
  const lastRevision$ = useMemo(() => {
    if (!isDeleted) return of(null)
    return defer(() => getDocumentAtRevision(getPublishedId(documentId), 'lastRevision')).pipe(
      map((document) => document ?? null),
      catchError((error) => {
        console.error('Error fetching the last revision of a deleted document', error)
        return of(null)
      }),
    )
  }, [documentId, getDocumentAtRevision, isDeleted])
  const lastRevision = useSyncObservable(lastRevision$, null)

  return {
    eventsStore,
    historyStore,
    lastRevisionDocument: eventsStore.revision?.document || lastRevision,
  }
}
