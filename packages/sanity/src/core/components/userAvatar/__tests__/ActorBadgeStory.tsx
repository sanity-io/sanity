import {type User} from '@sanity/types'
import {type AvatarSize, Card, Flex, Stack} from '@sanity/ui'
import {type ReactNode} from 'react'
import {Text} from 'ui5'

import {TestWrapper} from '../../../../../test/browser/TestWrapper'
import {ActorBadge} from '../ActorBadge'
import {UserAvatar} from '../UserAvatar'

const ada: User = {id: 'ada', displayName: 'Ada Lovelace', email: 'ada@example.com'}
const grace: User = {id: 'grace', displayName: 'Grace Hopper', email: 'grace@example.com'}

const CONTENT_AGENT = 'oc-content-agent'
const SIZES: AvatarSize[] = [0, 1, 2, 3]

function Labelled(props: {label: string; children: ReactNode}) {
  return (
    <Stack gap={2} style={{textAlign: 'center'}}>
      <Flex justify="center">{props.children}</Flex>
      <Text muted size={0} as="div" trim={true}>
        {props.label}
      </Text>
    </Stack>
  )
}

/**
 * Chromatic sentinel for the sparkles badge that marks an avatar when a
 * change was made through an app. Pins the 11px purple disc, the -4px
 * corner offset, and the ring in the card background colour — layout
 * TypeScript will not catch. Empty actorIds is the unbadged control. Does
 * not look up app names. Harness for the co-located Storybook CSF file.
 */
export function ActorBadgeStory() {
  return (
    <TestWrapper schemaTypes={[]}>
      <Stack gap={5}>
        <Flex align="center" gap={4}>
          <Labelled label="no actors">
            <ActorBadge actorIds={[]}>
              <UserAvatar size={1} user={ada} />
            </ActorBadge>
          </Labelled>
          {SIZES.map((size) => (
            <Labelled key={size} label={`size ${size}`}>
              <ActorBadge actorIds={[CONTENT_AGENT]}>
                <UserAvatar size={size} user={grace} />
              </ActorBadge>
            </Labelled>
          ))}
        </Flex>
        <Card padding={4} radius={2} shadow={1} style={{maxWidth: 280}}>
          <Flex align="center" gap={3} justify="space-between">
            <Text muted size={0} weight="medium" as="div" trim={true}>
              overlapped
            </Text>
            <Flex align="center">
              {[ada, grace].map((user, index) => (
                <div key={user.id} style={{marginLeft: index === 0 ? 0 : -6}}>
                  <ActorBadge actorIds={[CONTENT_AGENT]}>
                    <UserAvatar size={1} user={user} />
                  </ActorBadge>
                </div>
              ))}
            </Flex>
          </Flex>
        </Card>
      </Stack>
    </TestWrapper>
  )
}
