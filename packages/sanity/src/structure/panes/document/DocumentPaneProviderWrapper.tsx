import {memo, useCallback} from 'react'

import {SingleDocReleaseProvider} from '../../../core/singleDocRelease/context/SingleDocReleaseProvider'
import {EventsProvider} from '../../../core/store/events/EventsProvider'
import {getPublishedId} from '../../../core/util/draftUtils'
import {usePaneRouter} from '../../components/paneRouter/usePaneRouter'
import {EMPTY_PARAMS} from './constants'
import {DocumentPaneProvider} from './DocumentPaneProvider'
import {DocumentPerspectiveProvider} from './DocumentPerspectiveProvider'
import {type DocumentPaneProviderProps} from './types'
import {useDocumentHistory} from './useDocumentHistory'
import {usePaneOptions} from './usePaneOptions'

/**
 * @hidden
 * @internal
 */
export const DocumentPaneProviderWrapper = memo((props: DocumentPaneProviderProps) => {
  const {setParams, params} = usePaneRouter()
  const handleSetScheduledDraftPerspective = useCallback(
    (releaseId: string) => {
      setParams(
        {...params, scheduledDraft: releaseId},
        // We need to reset the perspective sticky param when we set the scheduled draft local perspective.
        // this is because the user may be clicking this from another perspective, for example they could be seeing a `release` perspective and then click to see this scheduled draft perspective.
        // the perspective sticky param was set to the release perspective, so we need to remove it.
        // We are changing both the params and the perspective sticky param to ensure that the scheduled draft perspective is set correctly.
        {perspective: ''},
      )
    },
    [params, setParams],
  )

  return (
    <DocumentPerspectiveProvider documentId={getPublishedId(props.pane.options.id)}>
      <SingleDocReleaseProvider onSetScheduledDraftPerspective={handleSetScheduledDraftPerspective}>
        <DocumentPaneWithHistory {...props} />
      </SingleDocReleaseProvider>
    </DocumentPerspectiveProvider>
  )
})

// A component of its own, because `useDocumentHistory` must read the perspective that
// `DocumentPerspectiveProvider` opens above for the `scheduledDraft` and `historyVersion` params.
function DocumentPaneWithHistory(props: DocumentPaneProviderProps) {
  const {params = EMPTY_PARAMS} = usePaneRouter()
  const options = usePaneOptions(props.pane.options, params)
  const {eventsStore, historyStore} = useDocumentHistory({
    documentId: options.id,
    documentType: options.type,
    params,
  })

  return (
    <EventsProvider value={eventsStore}>
      <DocumentPaneProvider {...props} historyStore={historyStore} />
    </EventsProvider>
  )
}
