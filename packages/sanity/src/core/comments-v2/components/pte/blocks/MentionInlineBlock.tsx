import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useCurrentUser, useUser} from '../../../../store/user/hooks'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'

const styles = stylex.create({
  mention: {
    backgroundColor: {
      'default': semantic['--sanity-color-selectable-default-hovered-bg'],
      ':is([data-active="true"])': semantic['--sanity-color-selectable-caution-pressed-bg'],
    },
    borderRadius: '2px',
    boxSizing: 'border-box',
    color: 'var(--card-link-fg-color)',
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    padding: '1px',
  },
})

interface MentionInlineBlockProps {
  userId: string
  selected: boolean
}

export function MentionInlineBlock(props: MentionInlineBlockProps) {
  const {selected, userId} = props
  const [user, loading] = useUser(userId)
  const currentUser = useCurrentUser()

  if (!user || loading)
    return (
      <Skeleton
        data-testid="comment-mentions-loading-skeleton"
        height={primitives['--sanity-font-text-0-line-height']}
        radius={1}
        width="10ch"
      />
    )

  return (
    <Tooltip
      portal
      content={
        <HStack align="center" gap={2}>
          <HStack>
            <CommentsAvatar user={user} />
          </HStack>

          <Text as="div" color="inherit" hasCapsize type="supporting">
            {user.displayName}
          </Text>
        </HStack>
      }
    >
      <span
        {...stylex.props(styles.mention)}
        data-active={currentUser?.sanityUserId === userId}
        data-selected={selected}
      >
        @{user.displayName}
      </span>
    </Tooltip>
  )
}
