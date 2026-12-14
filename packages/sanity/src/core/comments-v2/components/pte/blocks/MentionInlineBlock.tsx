import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {TextSkeleton, Text, Flex} from '../../../../../kit'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useCurrentUser, useUser} from '../../../../store/user/hooks'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'

const styles = stylex.create({
  span: {
    backgroundColor: semantic['--sanity-color-selectable-default-hovered-bg'],
    borderRadius: 2,
    boxSizing: 'border-box',
    color: 'var(--card-link-fg-color)',
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    padding: 1,
  },
  active: {
    backgroundColor: semantic['--sanity-color-selectable-caution-pressed-bg'],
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
  const isActive = currentUser?.sanityUserId === userId

  if (!user || loading)
    return (
      <TextSkeleton
        data-testid="comment-mentions-loading-skeleton"
        style={{width: '10ch'}}
        size={0}
        muted
        radius={1}
        animated
      />
    )

  return (
    <Tooltip
      portal
      content={
        <Flex alignItems="center" gap={2}>
          <Flex>
            <CommentsAvatar user={user} />
          </Flex>

          <Text size={1} as="div" trim={true}>
            {user.displayName}
          </Text>
        </Flex>
      }
    >
      <span
        data-selected={selected}
        data-active={isActive}
        {...stylex.props(styles.span, isActive && styles.active)}
      >
        @{user.displayName}
      </span>
    </Tooltip>
  )
}
