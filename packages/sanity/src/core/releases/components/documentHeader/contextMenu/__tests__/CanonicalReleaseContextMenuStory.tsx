import {type ReleaseDocument} from '@sanity/client'
import {type SchemaTypeDefinition} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {activeASAPRelease} from '../../../../__fixtures__/release.fixture'
import {CanonicalReleaseContextMenu} from '../CanonicalReleaseContextMenu'

const ARTICLE_SCHEMA: SchemaTypeDefinition[] = [
  {
    name: 'article',
    title: 'Article',
    type: 'document',
    fields: [{name: 'title', type: 'string'}],
  },
]

const NOOP = () => {}
const NOOP_ASYNC = () => Promise.resolve()

const SHARED = {
  documentType: 'article',
  onDiscard: NOOP,
  onCreateRelease: NOOP,
  onCopyToDrafts: NOOP_ASYNC,
  onCreateVersion: NOOP,
  hasCreatePermission: true,
  releaseLinkLocation: 'document_header' as const,
  releases: [] as ReleaseDocument[],
}

const PANELS = [
  {
    label: 'loading spinner in the menu',
    props: {
      ...SHARED,
      bundleId: 'rASAP',
      release: activeASAPRelease,
      releasesLoading: true,
      isPublished: false,
      hasDiscardPermission: true,
    },
  },
  {
    label: 'loaded version with view and discard',
    props: {
      ...SHARED,
      bundleId: 'rASAP',
      release: activeASAPRelease,
      releasesLoading: false,
      isPublished: false,
      hasDiscardPermission: true,
    },
  },
  {
    label: 'published document, no discard',
    props: {
      ...SHARED,
      bundleId: 'published',
      releasesLoading: false,
      isPublished: true,
      hasDiscardPermission: true,
    },
  },
  {
    label: 'discard without permission',
    props: {
      ...SHARED,
      bundleId: 'rASAP',
      release: activeASAPRelease,
      releasesLoading: false,
      isPublished: false,
      hasDiscardPermission: false,
    },
  },
]

/**
 * Chromatic sentinel for the document-header context menu of a published or
 * draft chip: View release, a ui5 Spinner while the releases list is still
 * loading, the closed Copy version to group, and the critical Discard
 * version row (including the disabled no-permission state). Empty
 * `releases` keeps the copy-to flyout closed so relative dates never
 * paint. Grid harness for the co-located Storybook CSF file.
 */
export function CanonicalReleaseContextMenuStory() {
  return (
    <TestWrapper schemaTypes={ARTICLE_SCHEMA} workspaceOptions={{releases: {enabled: true}}}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={4}>
          {PANELS.map(({label, props}) => (
            <VStack key={label} gap={2}>
              <Text muted size={1} weight="medium" as="div" trim={true}>
                {label}
              </Text>
              <Card padding={1} radius={2} shadow={2}>
                <CanonicalReleaseContextMenu {...props} />
              </Card>
            </VStack>
          ))}
        </VStack>
      </Card>
    </TestWrapper>
  )
}
