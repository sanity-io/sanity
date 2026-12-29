import {type Path, type SanityDocument, type SchemaType} from '@sanity/types'

import {PreviewCard} from '../../../core/components/previewCard/PreviewCard'
import {pathToString} from '../../../core/field/paths/helpers'
import {useDocumentPreviewStore} from '../../../core/store/datastores'
import {useDocumentPresence} from '../../../core/store/presence/useDocumentPresence'
import {getPublishedId} from '../../../core/util/draftUtils'
import {useDocumentPaneInfo} from '../../panes/document/useDocumentPaneInfo'
import {usePaneRouter} from '../paneRouter/usePaneRouter'

interface IncomingReferencePreviewProps {
  type: SchemaType
  value: SanityDocument
  /**
   * Path of the field holding the reference, used to deep link to that field. It is not always
   * possible to resolve: the referencing document we have at hand may not contain the reference
   * yet, for instance when the listener is lagging behind a recently created reference.
   */
  path?: Path
}

export function IncomingReferencePreview(props: IncomingReferencePreviewProps) {
  const {type, value, path} = props
  const publishedId = getPublishedId(value?._id)
  const documentPresence = useDocumentPresence(publishedId)
  const documentPreviewStore = useDocumentPreviewStore()
  const {ChildLink} = usePaneRouter()
  const {DocumentPreview} = useDocumentPaneInfo().host.components

  return (
    <PreviewCard
      __unstable_focusRing
      as={ChildLink}
      childId={publishedId}
      childParameters={{
        type: type.name,
        ...(Array.isArray(path) && path.length > 0 ? {path: pathToString(path)} : {}),
      }}
      data-as="a"
      radius={2}
    >
      <DocumentPreview
        documentPreviewStore={documentPreviewStore}
        icon={type.icon || false}
        layout="default"
        presence={documentPresence}
        schemaType={type}
        value={value}
      />
    </PreviewCard>
  )
}
