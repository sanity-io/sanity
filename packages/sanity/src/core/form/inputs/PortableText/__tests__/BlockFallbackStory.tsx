import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../../../astryx'
import {BlockObjectFallback, TextBlockFallback} from '../BlockFallback'

const DEFAULT_GUTTER = {hasBlockActions: false, isFullscreen: false, nested: false}
const NORMAL = {...DEFAULT_GUTTER, style: 'normal'}
const HEADING = {...DEFAULT_GUTTER, style: 'h1'}
const LIST_ITEM = {...DEFAULT_GUTTER, listItem: 'bullet'}

/**
 * Chromatic sentinel for the Portable Text lazy-block placeholders after the
 * mixed ui5 Box/Flex and Sanity UI Skeleton swap. Pins text-block vertical
 * padding by style (normal, heading, list), the top-level vs nested vs
 * fullscreen-with-actions gutter, and the bordered block-object preview row.
 * Animated skeletons pause at their end state in Chromatic.
 */
export function BlockFallbackStory() {
  return (
    <StudioCard padding={4} style={{maxWidth: 640}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            text · normal
          </Text>
          <TextBlockFallback {...NORMAL} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            text · heading
          </Text>
          <TextBlockFallback {...HEADING} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            text · list item
          </Text>
          <TextBlockFallback {...LIST_ITEM} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            text · nested
          </Text>
          <TextBlockFallback {...NORMAL} nested />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            text · fullscreen with actions
          </Text>
          <TextBlockFallback {...NORMAL} hasBlockActions isFullscreen />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            object · default
          </Text>
          <BlockObjectFallback {...DEFAULT_GUTTER} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            object · nested
          </Text>
          <BlockObjectFallback hasBlockActions={false} isFullscreen={false} nested />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="secondary" hasCapsize type="label" weight="medium">
            object · fullscreen with actions
          </Text>
          <BlockObjectFallback hasBlockActions isFullscreen nested={false} />
        </VStack>
      </VStack>
    </StudioCard>
  )
}
