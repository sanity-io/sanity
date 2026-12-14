import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {TestWrapper} from '../../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../../astryx'
import {activeASAPRelease} from '../../../../../releases/__fixtures__/release.fixture'
import {type VariantDocumentVersion} from '../../types'
import {VariantDocumentBundleChips} from '../VariantDocumentBundleChips'

const PUBLISHED: VariantDocumentVersion = {
  documentId: 'doc-1',
  bundleId: 'published',
  releaseRef: null,
  updatedAt: '2023-10-10T08:00:00Z',
}

const DRAFTS: VariantDocumentVersion = {
  documentId: 'doc-1',
  bundleId: 'drafts',
  releaseRef: null,
  updatedAt: '2023-10-10T08:00:00Z',
}

const RELEASE: VariantDocumentVersion = {
  documentId: 'doc-1',
  bundleId: activeASAPRelease.name,
  releaseRef: activeASAPRelease._id,
  updatedAt: '2023-10-10T08:00:00Z',
}

const RELEASES_BY_ID = new Map([[activeASAPRelease._id, activeASAPRelease]])

/**
 * Chromatic sentinel for variant-detail bundle chips (ui5 Box + badge tones
 * for published / drafts / release, plus overflow). Shared with Storybook
 * via a thin CSF wrapper.
 */
export function VariantDocumentBundleChipsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 360}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              published
            </Text>
            <VariantDocumentBundleChips releasesById={RELEASES_BY_ID} versions={[PUBLISHED]} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              drafts
            </Text>
            <VariantDocumentBundleChips releasesById={RELEASES_BY_ID} versions={[DRAFTS]} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              release
            </Text>
            <VariantDocumentBundleChips releasesById={RELEASES_BY_ID} versions={[RELEASE]} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" color="secondary" hasCapsize type="label">
              overflow
            </Text>
            <VariantDocumentBundleChips
              releasesById={RELEASES_BY_ID}
              versions={[PUBLISHED, DRAFTS, RELEASE]}
            />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
