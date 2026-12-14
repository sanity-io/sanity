import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {DocumentIcon} from '@sanity/icons/Document'
import {EditIcon} from '@sanity/icons/Edit'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {StudioCard} from '../../../../astryx'
import {CompactPreview} from '../CompactPreview'
import {DefaultPreview} from '../DefaultPreview'
import {DetailPreview} from '../DetailPreview'

const STATUS = (
  <Text as="div" type="supporting" size="xsm" color="inherit" hasCapsize>
    Draft
  </Text>
)

/**
 * Chromatic sentinel for ui5 Box padding on the three general preview
 * layouts (media vs no-media changes paddingLeft). Filled states only —
 * placeholders use animated skeletons. Shared with the co-located CSF file.
 */
export function DocumentPreviewsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <StudioCard padding={4} style={{maxWidth: 420}}>
        <VStack gap={8}>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              default / title only
            </Text>
            <DefaultPreview title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              default / media subtitle status
            </Text>
            <DefaultPreview
              media={<DocumentIcon />}
              status={STATUS}
              subtitle="Article"
              title="Summer launch"
            />
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              default / fallback title
            </Text>
            <DefaultPreview media={<DocumentIcon />} />
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              compact / media
            </Text>
            <CompactPreview media={<DocumentIcon />} status={<EditIcon />} title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              compact / no media
            </Text>
            <CompactPreview title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text as="div" type="label" color="secondary" hasCapsize>
              detail
            </Text>
            <DetailPreview
              description="Hero story for the campaign landing page."
              media={<DocumentIcon />}
              renderDefault={() => <span />}
              status={STATUS}
              subtitle="Article"
              title="Summer launch"
            />
          </VStack>
        </VStack>
      </StudioCard>
    </TestWrapper>
  )
}
