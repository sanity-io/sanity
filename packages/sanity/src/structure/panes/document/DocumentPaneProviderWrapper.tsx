import {memo} from 'react'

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
    <DocumentPerspectiveProvider documentId={getPublishedId(props.pane.options.id)}>
      <DocumentPaneProvider {...props} />
    </DocumentPerspectiveProvider>
  )
})
