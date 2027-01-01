import {type User} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, Flex, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {CommentsAvatar} from '../CommentsAvatar'
import {SpacerAvatar} from '../SpacerAvatar'

const ada: User = {id: 'ada', displayName: 'Ada Lovelace', email: 'ada@example.com'}
const prince: User = {id: 'prince', displayName: 'Prince', email: 'prince@example.com'}

/**
 * Chromatic sentinel for comments-v1 avatars after the panda class replaced
 * the styled ellipse stroke, and for SpacerAvatar's panda min-width token
 * that must match Sanity UI avatar size 1. Initials only (no image fetch).
 * Empty user is the sized placeholder next to the spacer.
 */
export function CommentsAvatarStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Card padding={4} style={{maxWidth: 360}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              two names
            </Text>
            <CommentsAvatar size={1} user={ada} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              single name
            </Text>
            <CommentsAvatar size={1} user={prince} />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              empty and spacer
            </Text>
            <Flex alignItems="center" gap={2}>
              <CommentsAvatar size={1} user={null} />
              <SpacerAvatar
                $size={1}
                data-testid="spacer-avatar"
                style={{height: 21, background: 'var(--card-border-color)'}}
              />
            </Flex>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
