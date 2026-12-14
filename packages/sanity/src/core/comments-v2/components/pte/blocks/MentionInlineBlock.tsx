import {Text, Flex} from '@sanity/ui'

import {TextSkeleton} from '../../../../../ui-components/skeleton/TextSkeleton'
import {Tooltip} from '../../../../../ui-components/tooltip/Tooltip'
import {useCurrentUser, useUser} from '../../../../store/user/hooks'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'
import {mention, mentionSkeleton} from './MentionInlineBlock.css'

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
        className={mentionSkeleton}
        data-testid="comment-mentions-loading-skeleton"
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
        className={mention}
        data-selected={selected}
        data-active={currentUser?.sanityUserId === userId}
      >
        @{user.displayName}
      </span>
    </Tooltip>
  )
}
