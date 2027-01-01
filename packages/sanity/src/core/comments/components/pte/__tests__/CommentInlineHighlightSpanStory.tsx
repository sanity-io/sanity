import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {CommentInlineHighlightSpan} from '../CommentInlineHighlightSpan'

/**
 * Chromatic sentinel for comments-v1 inline highlight after the panda class
 * replaced the styled span. Pins added, nested, hovered, authoring, and idle
 * yellow hues (light scheme). Fixture copy; no live comments.
 */
export function CommentInlineHighlightSpanStory() {
  return (
    <Card padding={4} style={{maxWidth: 360}}>
      <VStack gap={5}>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            added
          </Text>
          <CommentInlineHighlightSpan isAdded>added highlight</CommentInlineHighlightSpan>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            nested
          </Text>
          <CommentInlineHighlightSpan isAdded isNested>
            nested highlight
          </CommentInlineHighlightSpan>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            hovered
          </Text>
          <CommentInlineHighlightSpan isAdded isHovered>
            hovered highlight
          </CommentInlineHighlightSpan>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            authoring
          </Text>
          <CommentInlineHighlightSpan isAuthoring>authoring highlight</CommentInlineHighlightSpan>
        </VStack>
        <VStack gap={2}>
          <Text muted size={1} weight="medium" as="div" trim={true}>
            idle
          </Text>
          <CommentInlineHighlightSpan>idle text</CommentInlineHighlightSpan>
        </VStack>
      </VStack>
    </Card>
  )
}
