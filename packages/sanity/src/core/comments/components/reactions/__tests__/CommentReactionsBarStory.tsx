import {type CurrentUser} from '@sanity/types'
import {Card} from '@sanity/ui'
import {Text, VStack} from 'ui5'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {COMMENT_REACTION_OPTIONS} from '../../../constants'
import {commentsUsEnglishLocaleBundle} from '../../../i18n'
import {type CommentReactionItem} from '../../../types'
import {CommentReactionsBar} from '../CommentReactionsBar'
import {CommentReactionsMenu} from '../CommentReactionsMenu'
import {CommentReactionsUsersTooltip} from '../CommentReactionsUsersTooltip'

const NOOP = () => undefined
const SCHEMA_TYPES: [] = []

// `doug` matches TestWrapper's current user, so closed tooltip content names
// them as "You" without a user-store request.
const currentUser: CurrentUser = {
  id: 'doug',
  sanityUserId: 'doug',
  name: 'Doug',
  email: 'doug@sanity.io',
  // oxlint-disable-next-line no-deprecated -- will fix in a follow-up
  role: 'administrator',
  roles: [],
}

const REACTIONS: CommentReactionItem[] = [
  {_key: 'r1', shortName: ':+1:', userId: 'doug', addedAt: '2026-01-01T00:00:00.000Z'},
  {_key: 'r2', shortName: ':+1:', userId: 'someone-else', addedAt: '2026-01-01T00:01:00.000Z'},
  {_key: 'r3', shortName: ':heart:', userId: 'someone-else', addedAt: '2026-01-01T00:02:00.000Z'},
]

/**
 * Chromatic sentinel for comments-v1 reactions after the ui5 Flex/Grid
 * migration. The bar shows grouped emoji + count (current user selected on
 * thumbs-up), read-only, and upsell with the add button disabled. The emoji
 * grid is rendered on its own so the snapshot is not a closed popover.
 * Tooltips stay closed. Copy is locale-fixture only. comments-v2 is
 * snapshotted by its browser test.
 */
export function CommentReactionsBarStory() {
  return (
    <TestWrapper i18nBundles={[commentsUsEnglishLocaleBundle]} schemaTypes={SCHEMA_TYPES}>
      <Card padding={4} style={{maxWidth: 320}}>
        <VStack gap={5}>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              default
            </Text>
            <CommentReactionsBar
              currentUser={currentUser}
              mode="default"
              onSelect={NOOP}
              reactions={REACTIONS}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              read only
            </Text>
            <CommentReactionsBar
              currentUser={currentUser}
              mode="default"
              onSelect={NOOP}
              reactions={REACTIONS}
              readOnly
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              upsell
            </Text>
            <CommentReactionsBar
              currentUser={currentUser}
              mode="upsell"
              onSelect={NOOP}
              reactions={[]}
            />
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              emoji menu
            </Text>
            <Card padding={1} radius={3} border style={{maxWidth: 240}}>
              <CommentReactionsMenu onSelect={NOOP} options={COMMENT_REACTION_OPTIONS} />
            </Card>
          </VStack>
          <VStack gap={2}>
            <Text muted size={1} weight="medium" as="div" trim={true}>
              users tooltip (closed)
            </Text>
            <CommentReactionsUsersTooltip
              currentUser={currentUser}
              reactionName=":heart:"
              userIds={['doug']}
            >
              <button type="button">who reacted</button>
            </CommentReactionsUsersTooltip>
          </VStack>
        </VStack>
      </Card>
    </TestWrapper>
  )
}
