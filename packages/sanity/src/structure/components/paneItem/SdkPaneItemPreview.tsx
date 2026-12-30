import {useDocumentPreview} from '@sanity/sdk-react'
import {type ComponentType, Suspense, useRef} from 'react'
import {type GeneralPreviewLayoutKey, usePerspective} from 'sanity'

import {DocumentVersionsStatusIndicator} from '../../../core/components/documentStatusIndicator/DocumentVersionsStatusIndicator'
import {SanityDefaultPreview} from '../../../core/preview/components/SanityDefaultPreview'
import {useDocumentVersions} from '../../../core/releases/hooks/useDocumentVersions'
import {getPublishedId} from '../../../core/util/draftUtils'

interface SdkPaneItemPreviewProps {
  icon: ComponentType | false
  layout: GeneralPreviewLayoutKey
  value: {_id: string; _type: string}
}

/**
 * PROTOTYPE. Row preview from `useDocumentPreview` in `@sanity/sdk-react` instead of the Studio
 * preview store. The SDK preview ignores the schema: no `preview.select` or `prepare`, title from
 * fixed field candidates. The version indicator still comes from Studio's `useDocumentVersions`,
 * because the SDK has no hook that lists a document's versions.
 *
 * @internal
 */
export function SdkPaneItemPreview(props: SdkPaneItemPreviewProps) {
  const {icon, layout, value} = props
  const placeholder = <SanityDefaultPreview icon={icon} isPlaceholder layout={layout} />
  return (
    // `useDocumentPreview` suspends until its first result, so each row needs a boundary.
    <Suspense fallback={placeholder}>
      <SdkPaneItemPreviewInner {...props} />
    </Suspense>
  )
}

function SdkPaneItemPreviewInner({icon, layout, value}: SdkPaneItemPreviewProps) {
  const ref = useRef<HTMLDivElement>(null)
  const {perspectiveStack} = usePerspective()
  const publishedId = getPublishedId(value._id)
  const {versions} = useDocumentVersions({documentId: publishedId})
  const {data} = useDocumentPreview({
    documentId: publishedId,
    documentType: value._type,
    // The SDK `PerspectiveHandle` takes a release perspective object or a client perspective.
    // Studio's resolved stack is a client perspective array.
    perspective: perspectiveStack,
    ref,
  })

  return (
    <div ref={ref}>
      <SanityDefaultPreview
        title={data.title}
        subtitle={data.subtitle}
        media={data.media ? {asset: {_ref: data.media._ref}} : undefined}
        icon={icon}
        layout={layout}
        status={<DocumentVersionsStatusIndicator documentVersions={versions} />}
      />
    </div>
  )
}
