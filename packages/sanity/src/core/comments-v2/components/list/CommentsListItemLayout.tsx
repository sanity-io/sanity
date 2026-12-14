import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {IntentLink} from 'sanity/router'

import {StudioCard, useClickOutsideEvent} from '../../../astryx'
import {type AvatarSize} from '../../../components/userAvatar/UserAvatar'
import {useDidUpdate} from '../../../form/hooks/useDidUpdate'
import {useDateTimeFormat} from '../../../hooks/useDateTimeFormat'
import {type RelativeTimeOptions, useRelativeTime} from '../../../hooks/useRelativeTime'
import {type UserListWithPermissionsHookValue} from '../../../hooks/useUserListWithPermissions'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useUser} from '../../../store/user/hooks'
import {isDraftId, isPublishedId} from '../../../util/draftUtils'
import {hasCommentMessageValue, useCommentHasChanged} from '../../helpers'
import {useComments} from '../../hooks/useComments'
import {commentsLocaleNamespace} from '../../i18n'
import {
  type CommentContext,
  type CommentDocument,
  type CommentMessage,
  type CommentReactionOption,
  type CommentStatus,
  type CommentsUIMode,
  type CommentUpdatePayload,
} from '../../types'
import {CommentsAvatar} from '../avatars/CommentsAvatar'
import {getAvatarPx, SpacerAvatar} from '../avatars/SpacerAvatar'
import {FLEX_GAP} from '../constants'
import {CommentInput, type CommentInputHandle} from '../pte/comment-input/CommentInput'
import {CommentMessageSerializer} from '../pte/CommentMessageSerializer'
import {CommentReactionsBar} from '../reactions/CommentReactionsBar'
import {textStyles} from '../textStyles'
import {type CommentOrigin, CommentOriginBadge} from './CommentOriginBadge'
import {CommentsListItemContextMenu} from './CommentsListItemContextMenu'
import {CommentsListItemReferencedValue} from './CommentsListItemReferencedValue'

const stopPropagation = (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()

function CommentIntentLink({
  children,
  intent,
}: {
  children?: React.ReactNode
  intent?: CommentContext['intent']
}) {
  if (!intent) return null
  return (
    <IntentLink params={intent.params} intent={intent.name}>
      {children}
    </IntentLink>
  )
}

const EMPTY_ARRAY: [] = []

// `@sanity/color`'s gray 800 in the light scheme and gray 200 in the dark one
const MUTED_TEXT_COLOR = 'light-dark(#252837, #e3e4e8)'

const styles = stylex.create({
  // The floating layer with the context menu shows on hover when hover is supported. Else, the
  // layer is always visible
  contextMenu: {
    opacity: {
      'default': 1,
      '@media (hover: hover)': {
        'default': 0,
        ':focus-within': 1,
        [stylex.when.ancestor(':hover')]: 1,
      },
    },
    position: {
      'default': null,
      '@media (hover: hover)': 'absolute',
    },
    right: {
      'default': null,
      '@media (hover: hover)': 0,
    },
    top: {
      'default': null,
      '@media (hover: hover)': 0,
    },
    transform: {
      'default': null,
      '@media (hover: hover)': `translate(${primitives['--sanity-space-1']}, calc(-1 * ${primitives['--sanity-space-1']}))`,
    },
  },
  contextMenuShown: {
    opacity: 1,
  },
  root: {
    position: 'relative',
  },
  inner: {
    opacity: 1,
    transition: 'opacity 200ms ease',
  },
  innerMuted: {
    opacity: 0.5,
    transition: 'unset',
  },
  header: (minHeight: number) => ({
    flexBasis: '0%',
    flexGrow: 1,
    minHeight: `${minHeight}px`,
  }),
  headerBody: {
    minWidth: 0,
  },
  headerRow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  nameBox: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  time: {
    color: MUTED_TEXT_COLOR,
    minWidth: 'max-content',
  },
  intent: {
    color: MUTED_TEXT_COLOR,
  },
  intentBox: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  error: (minHeight: number) => ({
    minHeight: `${minHeight}px`,
  }),
  retryCard: {
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--card-bg-color)',
    },
    display: 'flex',
  },
  hidden: {
    display: 'none',
  },
  referencedValue: {
    marginBottom: primitives['--sanity-space-3'],
  },
  reactions: {
    marginTop: primitives['--sanity-space-2'],
  },
})

interface CommentsListItemLayoutProps {
  avatarSize?: AvatarSize
  canDelete?: boolean
  canEdit?: boolean
  comment: CommentDocument
  currentUser: CurrentUser
  hasError?: boolean
  hasReferencedValue?: boolean
  intent?: CommentContext['intent']
  isParent?: boolean
  isRetrying?: boolean
  mentionOptions: UserListWithPermissionsHookValue
  mode: CommentsUIMode
  onCopyLink?: (id: string) => void
  onCreateRetry?: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (id: string, message: CommentUpdatePayload) => void
  onInputKeyDown?: (event: React.KeyboardEvent) => void
  onReactionSelect?: (id: string, reaction: CommentReactionOption) => void
  onStatusChange?: (id: string, status: CommentStatus) => void
  readOnly?: boolean
  /** Shows the thread's context menu even though the pointer is not over the comment. */
  showParentMenu?: boolean
  withAvatar?: boolean
}

/**
 * The document a comment was made on, when that isn't the document being viewed.
 * Only draft vs published: versions and other ids return `null`.
 */
export function getForeignCommentOrigin(
  comment: CommentDocument,
  versionId: string | undefined,
): CommentOrigin | null {
  const source = comment.target?.sourceDocumentId
  if (!source || !versionId || source === versionId) return null
  if (!(isDraftId(source) || isPublishedId(source))) return null
  if (!(isDraftId(versionId) || isPublishedId(versionId))) return null
  return isDraftId(source) ? 'draft' : 'published'
}

const RELATIVE_TIME_OPTIONS: RelativeTimeOptions = {useTemporalPhrase: true}

export function CommentsListItemLayout(props: CommentsListItemLayoutProps) {
  const {
    avatarSize = 1,
    canDelete,
    canEdit,
    comment,
    currentUser,
    hasError,
    hasReferencedValue,
    intent,
    isParent,
    isRetrying,
    mentionOptions,
    mode,
    onCopyLink,
    onCreateRetry,
    onDelete,
    onEdit,
    onInputKeyDown,
    onReactionSelect,
    onStatusChange,
    readOnly,
    showParentMenu,
    withAvatar = true,
  } = props
  const {_createdAt, message, _id, lastEditedAt} = comment
  const authorId = comment._system?.createdBy ?? ''
  const [user] = useUser(authorId)
  const {t} = useTranslation(commentsLocaleNamespace)
  const {versionId} = useComments()
  const foreignOrigin = isParent ? getForeignCommentOrigin(comment, versionId) : null

  const [value, setValue] = useState<CommentMessage>(message)
  const [isEditing, setIsEditing] = useState<boolean>(false)
  const rootElementRef = useRef<HTMLDivElement | null>(null)
  const startMessage = useRef<CommentMessage>(message)
  const [menuOpen, setMenuOpen] = useState<boolean>(false)

  const commentInputRef = useRef<CommentInputHandle>(null)

  const hasChanges = useCommentHasChanged(value)
  const hasValue = useMemo(() => hasCommentMessageValue(value), [value])

  // Filter out reactions that's been optimistically removed from the comment.
  const reactions = (
    comment?.reactions?.filter((r) => r?._optimisticState !== 'removed') || EMPTY_ARRAY
  ).filter((r) => {
    // Filter out reactions that might have to incorrect format
    return 'userId' in r && 'shortName' in r
  })

  const hasReactions = Boolean(reactions?.length)

  // oxlint-disable-next-line react/purity -- falls back to the current time while the comment has no `_createdAt` yet
  const createdDate = _createdAt ? new Date(_createdAt) : new Date()
  const editedDate = lastEditedAt ? new Date(lastEditedAt) : null
  const createdTimeAgo = useRelativeTime(createdDate, RELATIVE_TIME_OPTIONS)
  const dateTimeFormat = useDateTimeFormat({dateStyle: 'full', timeStyle: 'medium'})
  const formattedCreatedAt = dateTimeFormat.format(createdDate)
  const formattedLastEditAt = editedDate ? dateTimeFormat.format(editedDate) : null
  const displayError = hasError || isRetrying

  // If the message has changed we need to update the value in the state
  // so that, when the user starts editing, the input is populated with the
  // latest message value.
  useEffect(() => {
    if (isEditing) return

    startMessage.current = message
    // oxlint-disable-next-line react/set-state-in-effect -- pre-existing violation, to be fixed in a follow-up
    setValue(message)
  }, [isEditing, message])

  const handleMenuOpen = useCallback(() => setMenuOpen(true), [])
  const handleMenuClose = useCallback(() => setMenuOpen(false), [])
  const handleCopyLink = useCallback(() => onCopyLink?.(_id), [_id, onCopyLink])
  const handleCreateRetry = useCallback(
    (e: React.MouseEvent<HTMLElement>) => {
      e.stopPropagation()
      onCreateRetry?.(_id)
    },
    [_id, onCreateRetry],
  )
  const handleDelete = useCallback(() => onDelete(_id), [_id, onDelete])

  const cancelEdit = useCallback(() => {
    setIsEditing(false)
    setValue(startMessage.current)
  }, [])

  const startDiscard = useCallback(() => {
    if (!hasValue || !hasChanges) {
      cancelEdit()
      return
    }
    commentInputRef.current?.discardDialogController.open()
  }, [cancelEdit, hasChanges, hasValue])

  const handleInputKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      // Don't act if the input already prevented this event
      if (event.isDefaultPrevented()) {
        return
      }
      // Discard the input text
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        startDiscard()
      }
      // Call parent handler
      if (onInputKeyDown) onInputKeyDown(event)
    },
    [onInputKeyDown, startDiscard],
  )

  const cancelDiscard = useCallback(() => {
    commentInputRef.current?.discardDialogController.close()
  }, [])

  const confirmDiscard = useCallback(() => {
    commentInputRef.current?.discardDialogController.close()
    cancelEdit()
  }, [cancelEdit])

  const handleReactionSelect = useCallback(
    (reaction: CommentReactionOption) => {
      onReactionSelect?.(_id, reaction)
    },
    [_id, onReactionSelect],
  )

  const handleEditSubmit = useCallback(
    (nextValue: CommentMessage) => {
      onEdit(_id, {message: nextValue})
      setIsEditing(false)
    },
    [_id, onEdit],
  )

  const handleOpenStatusChange = useCallback(() => {
    onStatusChange?.(_id, comment.status === 'open' ? 'resolved' : 'open')
  }, [_id, comment.status, onStatusChange])

  const toggleEdit = useCallback(() => {
    setIsEditing((v) => !v)
  }, [])

  const handleCloseMenu = useCallback(() => setMenuOpen(false), [])

  const handleRootKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Escape' && !hasChanges) {
        cancelEdit()
      }
    },
    [cancelEdit, hasChanges],
  )

  useDidUpdate(isEditing, handleCloseMenu)

  useClickOutsideEvent(!hasChanges && cancelEdit, () => [rootElementRef.current])

  const authorName = authorId
    ? user?.displayName
    : t('reactions.user-list.unknown-user-fallback-name')

  const name = authorName ? (
    <Text
      {...{title: authorName}}
      as="div"
      color="inherit"
      hasCapsize
      hasTruncateTooltip={false}
      maxLines={1}
      type="label"
    >
      {authorName}
    </Text>
  ) : (
    <Skeleton height={primitives['--sanity-font-text-1-line-height']} radius={1} width="50%" />
  )

  const avatarPx = getAvatarPx(avatarSize)

  return (
    <VStack
      data-menu-open={menuOpen ? 'true' : 'false'}
      data-testid="comments-list-item-layout"
      gap={5}
      onKeyDown={handleRootKeyDown}
      ref={rootElementRef}
      xstyle={[stylex.defaultMarker(), styles.root]}
    >
      <VStack
        gap={1}
        data-muted={displayError}
        xstyle={[styles.inner, displayError && styles.innerMuted]}
      >
        {foreignOrigin && <CommentOriginBadge origin={foreignOrigin} />}

        <HStack align="center" gap={FLEX_GAP} xstyle={styles.header(avatarPx)}>
          {withAvatar && <CommentsAvatar user={user} size={avatarSize} />}

          <VStack gap={2} paddingBlock={intent ? 2 : 0} xstyle={styles.headerBody}>
            <HStack
              align="center"
              paddingBlockEnd={comment.context?.intent ? 0 : 1}
              xstyle={styles.headerRow}
            >
              <HStack align="end" gap={2} xstyle={styles.headerRow}>
                <div {...stylex.props(styles.nameBox)}>{name}</div>

                {!displayError && (
                  <HStack align="center" gap={1}>
                    <Text as="div" color="inherit" hasCapsize size="xsm" xstyle={styles.time}>
                      <time dateTime={createdDate.toISOString()} title={formattedCreatedAt}>
                        {createdTimeAgo}
                      </time>
                    </Text>

                    {formattedLastEditAt && editedDate && (
                      <Text
                        {...{title: formattedLastEditAt}}
                        as="div"
                        color="inherit"
                        hasCapsize
                        size="xsm"
                        xstyle={styles.time}
                      >
                        <time dateTime={editedDate.toISOString()} title={formattedLastEditAt}>
                          ({t('list-item.layout-edited')})
                        </time>
                      </Text>
                    )}
                  </HStack>
                )}
              </HStack>
            </HStack>

            {intent && (
              <div {...stylex.props(styles.intentBox)}>
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  size="xsm"
                  xstyle={styles.intent}
                >
                  <Translate
                    t={t}
                    i18nKey="list-item.layout-context"
                    values={{title: intent.title, intent: 'edit'}}
                    components={{IntentLink: CommentIntentLink}}
                    componentProps={{intent}}
                  />
                </Text>
              </div>
            )}
          </VStack>

          {!isEditing && !displayError && (
            <div
              {...stylex.props(
                styles.contextMenu,
                (menuOpen || (isParent && showParentMenu)) && styles.contextMenuShown,
              )}
              data-root-menu={isParent ? 'true' : 'false'}
              onClick={stopPropagation}
            >
              <CommentsListItemContextMenu
                canDelete={canDelete}
                canEdit={canEdit}
                isParent={isParent}
                mode={mode}
                onCopyLink={onCopyLink ? handleCopyLink : undefined}
                onDeleteStart={handleDelete}
                onEditStart={toggleEdit}
                onMenuClose={handleMenuClose}
                onMenuOpen={handleMenuOpen}
                onReactionSelect={handleReactionSelect}
                onStatusChange={onStatusChange ? handleOpenStatusChange : undefined}
                readOnly={readOnly}
                status={comment.status}
              />
            </div>
          )}
        </HStack>

        {/*
         * Only inline comments carry a content snapshot, so its presence is the gate.
         * A comment whose selection has been cleared must still render the snapshot, as
         * that is the unlinked state `hasReferencedValue` exists to show.
         */}
        {Boolean(comment?.contentSnapshot) && (
          <HStack gap={FLEX_GAP} xstyle={styles.referencedValue}>
            {withAvatar && <SpacerAvatar size={avatarSize} />}

            <CommentsListItemReferencedValue
              hasReferencedValue={hasReferencedValue}
              value={comment?.contentSnapshot}
            />
          </HStack>
        )}

        {isEditing && (
          <HStack align="start" gap={2}>
            {withAvatar && <SpacerAvatar size={avatarSize} />}

            <VStack xstyle={styles.grow}>
              <CommentInput
                currentUser={currentUser}
                focusOnMount
                mentionOptions={mentionOptions}
                onChange={setValue}
                onDiscardCancel={cancelDiscard}
                onDiscardConfirm={confirmDiscard}
                onKeyDown={handleInputKeyDown}
                onSubmit={handleEditSubmit}
                readOnly={readOnly}
                ref={commentInputRef}
                value={value}
                withAvatar={false}
              />
            </VStack>
          </HStack>
        )}

        {!isEditing && (
          <HStack gap={FLEX_GAP}>
            {withAvatar && <SpacerAvatar size={avatarSize} />}

            <CommentMessageSerializer blocks={message} />
          </HStack>
        )}

        {hasReactions && (
          <HStack gap={FLEX_GAP} xstyle={styles.reactions}>
            {withAvatar && <SpacerAvatar size={avatarSize} />}

            <div onClick={stopPropagation}>
              <CommentReactionsBar
                currentUser={currentUser}
                mode={mode}
                onSelect={handleReactionSelect}
                reactions={reactions}
                readOnly={readOnly}
              />
            </div>
          </HStack>
        )}
      </VStack>

      {displayError && (
        <HStack gap={FLEX_GAP} xstyle={styles.error(avatarPx)}>
          {withAvatar && <SpacerAvatar size={avatarSize} />}

          <HStack align="center" gap={1} xstyle={styles.grow}>
            <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
              {hasError && t('list-item.layout-failed-sent')}
              {isRetrying && t('list-item.layout-posting')}
            </Text>

            <HStack xstyle={isRetrying ? styles.hidden : undefined}>
              <StudioCard
                as="button"
                focusRing
                onClick={handleCreateRetry}
                padding={1}
                radius={2}
                tone="primary"
                xstyle={styles.retryCard}
              >
                <Text
                  as="div"
                  color="inherit"
                  hasCapsize
                  type="supporting"
                  xstyle={textStyles.muted}
                >
                  {t('list-item.layout-retry')}
                </Text>
              </StudioCard>
            </HStack>
          </HStack>
        </HStack>
      )}
    </VStack>
  )
}
