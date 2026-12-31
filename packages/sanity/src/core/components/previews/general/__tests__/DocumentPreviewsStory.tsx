import {DocumentIcon} from '@sanity/icons/Document'
import {EditIcon} from '@sanity/icons/Edit'
import {Card} from '@sanity/ui'
import {Flex, Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {Media} from '../../_common/Media'
import {PREVIEW_SIZES} from '../../constants'
import {InlinePreview} from '../../portableText/InlinePreview'
import {CompactPreview} from '../CompactPreview'
import {DefaultPreview} from '../DefaultPreview'
import {DetailPreview} from '../DetailPreview'

const DEFAULT_MEDIA_DIMENSIONS = {
  ...PREVIEW_SIZES.default.media,
  aspect: 1,
  dpr: 1,
  fit: 'crop',
} as const
const COMPACT_MEDIA_DIMENSIONS = {
  ...PREVIEW_SIZES.compact.media,
  aspect: 1,
  dpr: 1,
  fit: 'crop',
} as const

const STATUS = (
  <Text size={0} as="div" trim={true}>
    Draft
  </Text>
)

/**
 * Chromatic sentinel for ui5 Box padding on the three general preview
 * layouts (media vs no-media changes paddingLeft), plus the shared `Media`
 * wrapper (string initials, icon, inset border). Filled states only —
 * placeholders use animated skeletons. Shared with the co-located CSF file.
 */
export function DocumentPreviewsStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 420}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default / title only
            </Text>
            <DefaultPreview title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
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
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default / fallback title
            </Text>
            <DefaultPreview media={<DocumentIcon />} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              compact / media
            </Text>
            <CompactPreview media={<DocumentIcon />} status={<EditIcon />} title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              compact / no media
            </Text>
            <CompactPreview title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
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
          <VStack gap={2}>
            <Text muted size={1} weight="medium">
              inline / media
            </Text>
            <InlinePreview media={<DocumentIcon />} title="Summer launch" />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium">
              inline / fallback title
            </Text>
            <InlinePreview />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              media · string
            </Text>
            <Flex gap={3}>
              <Media dimensions={DEFAULT_MEDIA_DIMENSIONS} layout="default" media="AB" />
              <Media dimensions={COMPACT_MEDIA_DIMENSIONS} layout="compact" media="AB" />
            </Flex>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              media · icon border vs none
            </Text>
            <Flex gap={3}>
              <Media
                dimensions={DEFAULT_MEDIA_DIMENSIONS}
                layout="default"
                media={<DocumentIcon />}
              />
              <Media
                border={false}
                dimensions={DEFAULT_MEDIA_DIMENSIONS}
                layout="default"
                media={<DocumentIcon />}
              />
            </Flex>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
