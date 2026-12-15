import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {Flex, Text, TextSkeleton} from '../../../../../ui-kit'
import {useCurrentUser, useUser} from '../../../../store/user/hooks'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'
import {mentionSpan} from './MentionInlineBlock.css'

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
      <TextSkeleton
        data-testid="comment-mentions-loading-skeleton"
        style={{width: '10ch'}}
        size={0}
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
        className={mentionSpan}
        data-selected={selected}
        data-active={currentUser?.sanityUserId === userId}
      >
        @{user.displayName}
      </span>
    </Tooltip>
  )
}
