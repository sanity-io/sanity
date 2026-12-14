import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'

import {DashboardLink} from '../../../../core/components/DashboardLink'
import {PreviewCard} from '../../../../core/components/previewCard/PreviewCard'
import {CrossDatasetReferencePreview} from '../../../../core/form/inputs/CrossDatasetReferenceInput/CrossDatasetReferencePreview'
import {type CrossDatasetIncomingReference} from '../types'
import {type CrossDatasetIncomingReferenceDocument} from './getCrossDatasetIncomingReferences'

const styles = stylex.create({
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  preview: {
    flex: 1,
  },
})

export function CrossDatasetIncomingReferenceDocumentPreview({
  type,
  document,
}: {
  document: CrossDatasetIncomingReferenceDocument
  type?: CrossDatasetIncomingReference
}) {
  const studioUrl = type?.studioUrl?.({id: document.id, type: document.type})
  return (
    <HStack key={document.id} align="center" gap={1}>
      <div {...stylex.props(styles.grow)}>
        <PreviewCard
          data-as={studioUrl ? 'a' : 'div'}
          radius={2}
          paddingRight={studioUrl ? 3 : 0}
          tone="inherit"
          focusRing
          tabIndex={0}
          xstyle={styles.preview}
          {...(studioUrl
            ? {href: studioUrl, target: '_blank', rel: 'noopener noreferrer', as: DashboardLink}
            : {})}
        >
          <CrossDatasetReferencePreview
            availability={document.availability}
            hasStudioUrl={Boolean(studioUrl)}
            showStudioUrlIcon={Boolean(studioUrl)}
            preview={document.preview}
            refType={
              type
                ? {
                    type: type.type,
                    title: document.preview.published?.title,
                    icon: () => null,
                    preview: type.preview,
                  }
                : undefined
            }
            projectId={document.projectId}
            dataset={document.dataset}
            id={document.id}
            showTypeLabel={false}
          />
        </PreviewCard>
      </div>
    </HStack>
  )
}
