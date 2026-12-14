import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {ChevronDownIcon} from '@sanity/icons/ChevronDown'
import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {
  type KeyboardEvent,
  memo,
  type MouseEvent,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react'

import {spacePx} from '../../../../ui-components/_shared/space'
import {Button} from '../../../../ui-components/button/Button'
import {useLayer} from '../../../astryx'
import {type AvatarSize} from '../../../components/userAvatar/UserAvatar'
import {type UserListWithPermissionsHookValue} from '../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {type CommentsSelectedPath} from '../../context/selected-path/types'
import {commentIntentIfDiffers, hasCommentMessageValue} from '../../helpers'
import {applyCommentIdAttr} from '../../hooks/useCommentsScroll'
import {commentsLocaleNamespace} from '../../i18n'
import {
  type CommentBaseCreatePayload,
  type CommentDocument,
  type CommentMessage,
  type CommentReactionOption,
  type CommentStatus,
  type CommentsUIMode,
  type CommentUpdatePayload,
} from '../../types'
import {SpacerAvatar} from '../avatars/SpacerAvatar'
import {CommentInput, type CommentInputHandle} from '../pte/comment-input/CommentInput'
import {canDeleteComment, canEditComment} from './commentPermissions'
import {CommentsListItemLayout} from './CommentsListItemLayout'
import {ThreadCard} from './ThreadCard'

const EMPTY_ARRAY: [] = []

const MAX_COLLAPSED_REPLIES = 5

const DEFAULT_AVATAR_CONFIG: CommentsListItemProps['avatarConfig'] = {
  avatarSize: 1,
  parentCommentAvatar: true,
  replyAvatar: true,
  threadCommentsAvatar: true,
}

// data-active = when the comment is selected
// data-hovered = when the mouse is over the comment
const styles = stylex.create({
  card: {
    boxShadow: {
      'default': null,
      ':has(> [data-ui="GhostButton"]:focus-visible)':
        'inset 0 0 0 1px var(--card-border-color), 0 0 0 1px var(--card-bg-color), 0 0 0 2px var(--card-focus-ring-color)',
    },
    position: 'relative',
  },
  ghostButton: {
    appearance: 'none',
    backgroundColor: 'transparent',
    backgroundImage: 'none',
    borderWidth: 0,
    bottom: 0,
    left: 0,
    margin: 0,
    opacity: 0,
    padding: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  list: {
    gap: primitives['--sanity-space-4'],
    listStyle: 'none',
    margin: 0,
    padding: 0,
  },
  listPadding: (padding: string) => ({
    padding,
  }),
  noReplyPadding: {
    paddingBottom: primitives['--sanity-space-1'],
  },
  item: {
    listStyle: 'none',
  },
  expand: {
    paddingBlock: primitives['--sanity-space-1'],
  },
})

export interface CommentsListItemProps {
  avatarConfig?: {
    avatarSize: AvatarSize
    parentCommentAvatar: boolean
    replyAvatar: boolean
    threadCommentsAvatar: boolean
  }
  canReply?: boolean
  currentUser: CurrentUser
  hasReferencedValue?: boolean
  /** A spacing index of the padding around the thread's comments. */
  innerPadding?: number
  isSelected: boolean
  mentionOptions: UserListWithPermissionsHookValue
  mode: CommentsUIMode
  onCopyLink?: (id: string) => void
  onCreateRetry: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (id: string, payload: CommentUpdatePayload) => void
  onKeyDown?: (event: KeyboardEvent) => void
  onPathSelect?: (nextPath: CommentsSelectedPath) => void
  onReactionSelect?: (id: string, reaction: CommentReactionOption) => void
  onReply: (payload: CommentBaseCreatePayload) => void
  onStatusChange?: (id: string, status: CommentStatus) => void
  parentComment: CommentDocument
  readOnly?: boolean
  replies: CommentDocument[] | undefined
}

export const CommentsListItem = memo(function CommentsListItem(props: CommentsListItemProps) {
  const {
    avatarConfig = DEFAULT_AVATAR_CONFIG,
    canReply,
    currentUser,
    hasReferencedValue,
    innerPadding,
    isSelected,
    mentionOptions,
    mode,
    onCopyLink,
    onCreateRetry,
    onDelete,
    onEdit,
    onKeyDown,
    onPathSelect,
    onReactionSelect,
    onReply,
    onStatusChange,
    parentComment,
    readOnly,
    replies = EMPTY_ARRAY,
  } = props
  const {t} = useTranslation(commentsLocaleNamespace)
  const [value, setValue] = useState<CommentMessage>(EMPTY_ARRAY)
  const [collapsed, setCollapsed] = useState<boolean>(true)
  const replyInputRef = useRef<CommentInputHandle>(null)

  const {isTopLayer} = useLayer()

  const hasValue = useMemo(() => hasCommentMessageValue(value), [value])

  const [mouseOver, setMouseOver] = useState<boolean>(false)

  const handleMouseEnter = () => setMouseOver(true)
  const handleMouseLeave = () => setMouseOver(false)

  const handleReplySubmit = (nextValue: CommentMessage) => {
    const nextComment: CommentBaseCreatePayload = {
      message: nextValue,
      parentCommentId: parentComment._id,
      status: parentComment?.status || 'open',
      // Since this is a reply to an existing comment, we use the same thread ID as the parent
      threadId: parentComment.threadId,
      // A new comment will not have any reactions
      reactions: EMPTY_ARRAY,

      payload: {
        fieldPath: parentComment.target.path?.field || '',
      },
    }

    onReply?.(nextComment)
    setValue(EMPTY_ARRAY)
  }

  const startDiscard = useCallback(() => {
    if (!hasValue) {
      setValue(EMPTY_ARRAY)
      return
    }

    replyInputRef.current?.discardDialogController.open()
  }, [hasValue])

  const handleInputKeyDown = useCallback(
    (event: KeyboardEvent) => {
      // Don't act if the input already prevented this event
      if (event.isDefaultPrevented()) {
        return
      }
      // Discard input text with Escape
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        startDiscard()
      }
    },
    [startDiscard],
  )

  const cancelDiscard = useCallback(() => {
    replyInputRef.current?.discardDialogController.close()
  }, [])

  const confirmDiscard = useCallback(() => {
    setValue(EMPTY_ARRAY)
    replyInputRef.current?.discardDialogController.close()
    replyInputRef.current?.focus()
  }, [])

  const handleThreadRootClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      e.stopPropagation()

      // Don't act if the click was caused by clicking
      // outside e.g. a popover or a menu
      if (!isTopLayer) return

      onPathSelect?.({
        fieldPath: parentComment.target.path?.field || '',
        origin: 'inspector',
        threadId: parentComment.threadId,
      })
    },
    [isTopLayer, onPathSelect, parentComment.target.path?.field, parentComment.threadId],
  )

  const handleExpand = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    setCollapsed(false)
  }, [])

  const splicedReplies = useMemo(() => {
    if (collapsed) return replies?.slice(-MAX_COLLAPSED_REPLIES)
    return replies
  }, [replies, collapsed])

  const showCollapseButton = useMemo(() => {
    if (!replies) return false
    return replies.length > MAX_COLLAPSED_REPLIES
  }, [replies])

  const expandButtonText = `${replies?.length - MAX_COLLAPSED_REPLIES} more ${
    replies?.length - MAX_COLLAPSED_REPLIES === 1 ? 'comment' : 'comments'
  }`

  return (
    <ThreadCard
      data-active={isSelected ? 'true' : 'false'}
      data-hovered={mouseOver ? 'true' : 'false'}
      data-testid="comments-list-item"
      data-ui="CommentsListItem"
      onClick={handleThreadRootClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      xstyle={styles.card}
    >
      <button
        {...stylex.props(styles.ghostButton)}
        aria-label={t('list-item.go-to-field-button.aria-label')}
        data-ui="GhostButton"
        type="button"
      />

      <VStack
        as="ul"
        // Add some extra padding to the bottom if there is no reply input.
        // This is to make the UI look more balanced.
        xstyle={[
          styles.list,
          innerPadding !== undefined && styles.listPadding(spacePx(innerPadding)),
          !canReply && styles.noReplyPadding,
        ]}
      >
        <VStack as="li" {...applyCommentIdAttr(parentComment._id)} xstyle={styles.item}>
          <CommentsListItemLayout
            avatarSize={avatarConfig.avatarSize}
            canDelete={canDeleteComment(parentComment, currentUser.sanityUserId)}
            canEdit={canEditComment(parentComment, currentUser.sanityUserId)}
            comment={parentComment}
            currentUser={currentUser}
            hasError={parentComment._state?.type === 'createError'}
            hasReferencedValue={hasReferencedValue}
            intent={parentComment.context?.intent}
            isParent
            isRetrying={parentComment._state?.type === 'createRetrying'}
            mentionOptions={mentionOptions}
            mode={mode}
            onCopyLink={onCopyLink}
            onCreateRetry={onCreateRetry}
            onDelete={onDelete}
            onEdit={onEdit}
            onInputKeyDown={onKeyDown}
            onReactionSelect={onReactionSelect}
            onStatusChange={onStatusChange}
            readOnly={readOnly}
            showParentMenu={mouseOver && !isSelected}
            withAvatar={avatarConfig.parentCommentAvatar}
          />
        </VStack>

        {showCollapseButton && collapsed && (
          <HStack gap={1} xstyle={styles.expand}>
            <SpacerAvatar />

            <Button
              iconRight={ChevronDownIcon}
              mode="bleed"
              onClick={handleExpand}
              text={expandButtonText}
              tooltipProps={null}
            />
          </HStack>
        )}

        {splicedReplies.map((reply) => (
          <VStack key={reply._id} as="li" {...applyCommentIdAttr(reply._id)} xstyle={styles.item}>
            <CommentsListItemLayout
              avatarSize={avatarConfig.avatarSize}
              canDelete={canDeleteComment(reply, currentUser.sanityUserId)}
              canEdit={canEditComment(reply, currentUser.sanityUserId)}
              comment={reply}
              currentUser={currentUser}
              hasError={reply._state?.type === 'createError'}
              isRetrying={reply._state?.type === 'createRetrying'}
              intent={commentIntentIfDiffers(parentComment, reply)}
              mentionOptions={mentionOptions}
              mode={mode}
              onCopyLink={onCopyLink}
              onCreateRetry={onCreateRetry}
              onDelete={onDelete}
              onEdit={onEdit}
              onInputKeyDown={handleInputKeyDown}
              onReactionSelect={onReactionSelect}
              readOnly={readOnly}
              withAvatar={avatarConfig.threadCommentsAvatar}
            />
          </VStack>
        ))}

        {canReply && (
          <CommentInput
            avatarSize={avatarConfig.avatarSize}
            currentUser={currentUser}
            expandOnFocus
            mentionOptions={mentionOptions}
            onChange={setValue}
            onDiscardCancel={cancelDiscard}
            onDiscardConfirm={confirmDiscard}
            onKeyDown={handleInputKeyDown}
            onSubmit={handleReplySubmit}
            placeholder={
              mode === 'upsell'
                ? t('compose.reply-placeholder-upsell')
                : t('compose.reply-placeholder')
            }
            readOnly={readOnly || mode === 'upsell'}
            ref={replyInputRef}
            value={value}
            withAvatar={avatarConfig.replyAvatar}
          />
        )}
      </VStack>
    </ThreadCard>
  )
})
