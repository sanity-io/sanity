import {type ObjectSchemaType} from '@sanity/types'
import {useMemo} from 'react'
import {usePerspective} from 'sanity'

import {useSchema} from '../../../core/hooks/useSchema'
import {useTargetDocumentState} from '../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../core/perspective/getDefaultVariant'
import {PerspectiveProvider} from '../../../core/perspective/PerspectiveProvider'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {useArchivedReleases} from '../../../core/releases/store/useArchivedReleases'
import {getReleaseIdFromReleaseDocumentId} from '../../../core/releases/util/getReleaseIdFromReleaseDocumentId'
import {EventsProvider} from '../../../core/store/events/EventsProvider'
import {useEventsStore} from '../../../core/store/events/useEventsStore'
import {getDraftId, getPublishedId, getVersionId} from '../../../core/util/draftUtils'
import {EMPTY_ARRAY} from '../../../core/util/empty'
import {getTargetDocument} from '../../../core/util/getTargetDocument'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'
import {EMPTY_PARAMS} from './constants'
import {DocumentPaneProvider} from './DocumentPaneProvider'
import {type DocumentPaneProviderProps} from './types'
import {usePaneOptions} from './usePaneOptions'

export const DocumentEventsPane = (props: DocumentPaneProviderProps) => {
  const {params = EMPTY_PARAMS} = usePaneRouter()
  const options = usePaneOptions(props.pane.options, params)
  const schema = useSchema()
  const schemaType = schema.get(options.type) as ObjectSchemaType | undefined
  const liveEdit = Boolean(schemaType?.liveEdit)

  const {selectedPerspectiveName, selectedPerspective, selectedVariants} = usePerspective()
  const selectedVariant = getDefaultVariant(selectedVariants)
  const {data: archivedReleases} = useArchivedReleases()
  const {versions} = useDocumentVersions({documentId: getPublishedId(options.id)})
  const targetDocumentState = useTargetDocumentState(getPublishedId(options.id))
  const draftVersion = getTargetDocument({
    bundle: 'drafts',
    variant: selectedVariant?._id,
    documentVersions: versions,
  })

  const showingPublishedOnDraft = liveEdit && selectedPerspective === 'drafts' && !draftVersion
  const {rev, since} = params
  const historyVersion = params.historyVersion
  const documentId = useMemo(() => {
    if (showingPublishedOnDraft) {
      return getPublishedId(options.id)
    }
    if (
      historyVersion &&
      archivedReleases.some(
        (release) => getReleaseIdFromReleaseDocumentId(release._id) === historyVersion,
      )
    ) {
      // Check if we have a release that matches with this historyVersion
      return getVersionId(options.id, historyVersion)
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
      return getDraftId(options.id)
    }
    if (selectedPerspectiveName === 'published') {
      return getPublishedId(options.id)
    }
    if (selectedPerspectiveName.length !== 0) {
      return getVersionId(options.id, selectedPerspectiveName)
    }
    return options.id
  }, [
    archivedReleases,
    historyVersion,
    selectedPerspectiveName,
    options.id,
    showingPublishedOnDraft,
    targetDocumentState,
  ])

  const eventsStore = useEventsStore({documentId, documentType: options.type, rev, since})

  const historyStoreProps = useMemo(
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

  const value = useMemo(() => eventsStore, [eventsStore])

  return (
    <EventsProvider value={value}>
      {historyVersion ? (
        <PerspectiveProvider
          selectedPerspectiveName={historyVersion}
          excludedPerspectives={EMPTY_ARRAY}
        >
          <DocumentPaneProvider {...props} historyStore={historyStoreProps} />
        </PerspectiveProvider>
      ) : (
        <DocumentPaneProvider {...props} historyStore={historyStoreProps} />
      )}
    </EventsProvider>
  )
}
