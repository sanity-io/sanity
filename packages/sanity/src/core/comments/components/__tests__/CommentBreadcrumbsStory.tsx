import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'

import {StudioCard} from '../../../astryx'
import {CommentBreadcrumbs} from '../CommentBreadcrumbs'
import {textStyles} from '../textStyles'

interface CommentBreadcrumbsStoryProps {
  maxLength?: number
  titlePath?: string[]
}

export function CommentBreadcrumbsStory({
  maxLength = 4,
  titlePath = ['Article', 'Body', 'Image'],
}: CommentBreadcrumbsStoryProps) {
  return (
    <StudioCard padding={4}>
      <VStack gap={8}>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
            short path
          </Text>
          <CommentBreadcrumbs maxLength={maxLength} titlePath={titlePath} />
        </VStack>
        <VStack gap={2}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
            truncated
          </Text>
          <CommentBreadcrumbs
            maxLength={maxLength}
            titlePath={['Article', 'Body', 'Content', 'Block', 'Image', 'Alt text']}
          />
        </VStack>
      </VStack>
    </StudioCard>
  )
}
