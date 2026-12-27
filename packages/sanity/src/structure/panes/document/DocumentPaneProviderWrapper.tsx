import {memo} from 'react'

import {CopyPasteProvider} from '../../../core/studio/copyPaste/CopyPasteProvider'
import {getPublishedId} from '../../../core/util/draftUtils'
import {DocumentPaneProvider} from './DocumentPaneProvider'
import {DocumentPerspectiveProvider} from './DocumentPerspectiveProvider'
import {type DocumentPaneProviderProps} from './types'

/**
 * @hidden
 * @internal
 */
export const DocumentPaneProviderWrapper = memo((props: DocumentPaneProviderProps) => {
  return (
    <CopyPasteProvider>
      <DocumentPerspectiveProvider documentId={getPublishedId(props.pane.options.id)}>
        <DocumentPaneProvider {...props} />
      </DocumentPerspectiveProvider>
    </CopyPasteProvider>
  )
})
