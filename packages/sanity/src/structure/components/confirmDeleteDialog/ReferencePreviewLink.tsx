import {type SchemaType} from '@sanity/types'
import {type SanityDocument} from 'sanity'

import {PreviewCard} from '../../../core/components/previewCard/PreviewCard'
import {useDocumentPreviewStore} from '../../../core/store/datastores'
import {useDocumentPresence} from '../../../core/store/presence/useDocumentPresence'
import {getPublishedId} from '../../../core/util/draftUtils'
import {PaneItemPreview} from '../paneItem/PaneItemPreview'
import {usePaneRouter} from '../paneRouter/usePaneRouter'

const EMPTY_ARRAY: [] = []

interface ReferencePreviewLinkProps {
  onClick?: () => void
  type: SchemaType & {icon?: any}
  value: SanityDocument | {_id: string; _type: string}
}

export function ReferencePreviewLink(props: ReferencePreviewLinkProps) {
  const {onClick, type, value} = props
  const publishedId = getPublishedId(value?._id)
  const documentPresence = useDocumentPresence(publishedId)
  const documentPreviewStore = useDocumentPreviewStore()
  const {ReferenceChildLink} = usePaneRouter()

  return (
    <PreviewCard
      __unstable_focusRing
      as={ReferenceChildLink}
      documentId={value?._id}
      documentType={type?.name}
      parentRefPath={EMPTY_ARRAY}
      data-as="a"
      onClick={onClick}
      radius={2}
    >
      <PaneItemPreview
        documentPreviewStore={documentPreviewStore}
        icon={type?.icon}
        layout="compact"
        presence={documentPresence?.length > 0 ? documentPresence : EMPTY_ARRAY}
        quietVersionsStatus
        schemaType={type}
        value={value}
      />
    </PreviewCard>
  )
}
