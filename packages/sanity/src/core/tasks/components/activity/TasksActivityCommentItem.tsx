import {type CurrentUser} from '@sanity/types'
import {useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx/lite'
import {type ComponentProps, type CSSProperties, use} from 'react'

import {CommentsListItem} from '../../../comments-v2/components/list/CommentsListItem'
import {useComments} from '../../../comments-v2/hooks/useComments'
import {CommentsListItem as CommentsListItemLegacy} from '../../../comments/components/list/CommentsListItem'
import {useComments as useCommentsLegacy} from '../../../comments/hooks/useComments'
import {type UserListWithPermissionsHookValue} from '../../../hooks/useUserListWithPermissions'
import {useWorkspace} from '../../../studio/workspace'
import {useTasksMode} from '../../context/enabled/useTasksMode'
import {commentListItemRoot, space2Var} from './TasksActivityCommentItem.css'
import {ActivityItem} from './TasksActivityItem'
import {type TaskCommentReply} from './types'

const COMMENTS_LIST_ITEM_AVATAR_CONFIG = {
  parentCommentAvatar: false,
  threadCommentsAvatar: true,
  replyAvatar: true,
  avatarSize: 0,
} as const

interface TasksActivityCommentItemProps {
  /**
   * The id of the comment that starts the thread. The thread itself is read
   * from the comments implementation the task is using.
   */
  commentId: string
  currentUser: CurrentUser
  mentionOptions: UserListWithPermissionsHookValue
  onCreateRetry: (id: string) => void
  onDelete: (id: string) => void
  onReply: (reply: TaskCommentReply) => void
}

function CommentListItemRoot(props: ComponentProps<'div'>) {
  const {className, style, ...rest} = props
  const {space} = useThemeV2()
  return (
    <div
      {...rest}
      className={clsx(commentListItemRoot, className)}
      style={{[space2Var]: `${space[2]}px`, ...style} as CSSProperties}
    />
  )
}

/**
 * Comment thread in the activity log. Picks v1 or v2 from `comments.legacy`.
 */
export function TasksActivityCommentItem(props: TasksActivityCommentItemProps) {
  const {comments} = useWorkspace()

  if (comments.legacy) {
    return <TasksActivityCommentItemV1 {...props} />
  }

  return <TasksActivityCommentItemV2 {...props} />
}

/**
 * Comment thread wired to the v1 comments context.
 */
function TasksActivityCommentItemV1(props: TasksActivityCommentItemProps) {
  const {commentId, currentUser, mentionOptions, onCreateRetry, onDelete, onReply} = props
  const mode = use(useTasksMode())
  const {comments, operation} = useCommentsLegacy()

  const thread = comments.data.open.find((item) => item.parentComment._id === commentId)

  if (!thread) return null

  return (
    <ActivityItem userId={thread.parentComment.authorId} avatarPaddingTop={3}>
      <CommentListItemRoot>
        <CommentsListItemLegacy
          avatarConfig={COMMENTS_LIST_ITEM_AVATAR_CONFIG}
          canReply
          currentUser={currentUser}
          isSelected={false}
          mentionOptions={mentionOptions}
          mode={mode ?? 'default'}
          onCreateRetry={onCreateRetry}
          onDelete={onDelete}
          onEdit={operation.update}
          onReactionSelect={operation.react}
          onReply={onReply}
          parentComment={thread.parentComment}
          replies={thread.replies}
        />
      </CommentListItemRoot>
    </ActivityItem>
  )
}

/**
 * Comment thread wired to the v2 comments context.
 */
function TasksActivityCommentItemV2(props: TasksActivityCommentItemProps) {
  const {commentId, currentUser, mentionOptions, onCreateRetry, onDelete, onReply} = props
  const mode = use(useTasksMode())
  const {comments, operation, readOnly} = useComments()

  const thread = comments.data.open.find((item) => item.parentComment._id === commentId)

  if (!thread) return null

  return (
    <ActivityItem userId={thread.parentComment._system?.createdBy ?? ''} avatarPaddingTop={3}>
      <CommentListItemRoot>
        <CommentsListItem
          avatarConfig={COMMENTS_LIST_ITEM_AVATAR_CONFIG}
          canReply
          currentUser={currentUser}
          isSelected={false}
          mentionOptions={mentionOptions}
          mode={mode ?? 'default'}
          onCreateRetry={onCreateRetry}
          onDelete={onDelete}
          onEdit={operation.update}
          onReactionSelect={operation.react}
          onReply={onReply}
          parentComment={thread.parentComment}
          readOnly={readOnly}
          replies={thread.replies}
        />
      </CommentListItemRoot>
    </ActivityItem>
  )
}
