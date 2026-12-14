import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {MenuDivider} from '../../../../../ui-components/menu/MenuDivider'
import {TooltipDelayGroupProvider} from '../../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {StudioCard} from '../../../../astryx'
import {type AvatarSize} from '../../../../components/userAvatar/UserAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useUser} from '../../../../store/user/hooks'
import {commentsLocaleNamespace} from '../../../i18n'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'
import {MentionIcon} from '../../icons/MentionIcon'
import {SendIcon} from '../../icons/SendIcon'
import {type CommentInputRenderBlock} from './CommentInput'
import {Editable} from './Editable'
import {useCommentInput} from './useCommentInput'

const INPUT_RING = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-enabled-border']}`
const INPUT_RING_HOVERED = `inset 0 0 0 1px ${semantic['--sanity-color-input-default-hovered-border']}`
const INPUT_RING_FOCUSED = 'inset 0 0 0 1px var(--card-focus-ring-color)'

const styles = stylex.create({
  root: {
    borderRadius: primitives['--sanity-radius-2'],
    boxShadow: {
      'default': INPUT_RING,
      ':hover': INPUT_RING_HOVERED,
    },
    flex: 1,
    minWidth: 0,
  },
  // The input shows the ring of the focus while the editor has the focus
  focused: {
    boxShadow: {
      'default': INPUT_RING_FOCUSED,
      ':hover': INPUT_RING_FOCUSED,
    },
  },
  // Collapsed until it has the focus (`expandOnFocus`): no background or ring around it
  collapsed: {
    backgroundColor: {
      'default': 'transparent',
      ':focus-within': 'var(--card-bg-color)',
    },
    boxShadow: {
      'default': 'none',
      ':hover': 'none',
      ':focus-within': INPUT_RING,
    },
  },
  editableWrap: {
    maxHeight: '20vh',
    overflowY: 'auto',
    paddingBlock: primitives['--sanity-space-2'],
    paddingInline: primitives['--sanity-space-1'],
  },
  editableWrapExpanded: {
    minHeight: '1em',
  },
  editableWrapCollapsed: {
    minHeight: {
      default: null,
      [stylex.when.ancestor(':focus-within')]: '1em',
    },
  },
  actionsCollapsed: {
    display: {
      default: 'none',
      [stylex.when.ancestor(':focus-within')]: 'flex',
    },
  },
  divider: {
    backgroundColor: semantic['--sanity-color-surface-default-border'],
    borderTopWidth: 0,
    height: '20px',
    width: '1px',
  },
  avatarContainer: {
    alignItems: 'center',
    display: 'flex',
    minHeight: '24px',
  },
})

interface CommentInputInnerProps {
  avatarSize?: AvatarSize
  currentUser: CurrentUser
  focusLock?: boolean
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  onBlur?: (e: React.FormEvent<HTMLDivElement>) => void
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  onFocus?: (e: React.FormEvent<HTMLDivElement>) => void
  onKeyDown?: (e: React.KeyboardEvent) => void
  onSubmit?: () => void
  placeholder?: React.ReactNode
  renderBlock: CommentInputRenderBlock
  withAvatar?: boolean
}

export function CommentInputInner(props: CommentInputInnerProps) {
  const {
    avatarSize = 1,
    currentUser,
    focusLock,
    onBlur,
    onFocus,
    onKeyDown,
    onSubmit,
    placeholder,
    renderBlock,
    withAvatar,
  } = props

  const [user] = useUser(currentUser.id)
  const {
    canSubmit,
    expandOnFocus,
    focused,
    hasChanges,
    insertAtChar,
    openMentions,
    readOnly,
    mentionOptions,
  } = useCommentInput()

  const {t} = useTranslation(commentsLocaleNamespace)
  const avatar = withAvatar ? (
    <div {...stylex.props(styles.avatarContainer)}>
      <CommentsAvatar user={user} size={avatarSize} />
    </div>
  ) : null

  const handleMentionButtonClicked = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      insertAtChar()
      openMentions()
    },
    [insertAtChar, openMentions],
  )

  const collapsed = expandOnFocus && !canSubmit

  return (
    <HStack align="start" gap={2}>
      {avatar}

      <StudioCard
        id="comment-input-root"
        data-expand-on-focus={collapsed ? 'true' : 'false'}
        data-focused={focused ? 'true' : 'false'}
        tone={readOnly ? 'transparent' : 'default'}
        xstyle={[
          stylex.defaultMarker(),
          styles.root,
          collapsed && styles.collapsed,
          focused && styles.focused,
        ]}
      >
        <VStack>
          <div
            {...stylex.props(
              styles.editableWrap,
              collapsed ? styles.editableWrapCollapsed : styles.editableWrapExpanded,
            )}
            data-ui="CommentInputEditableWrap"
          >
            <Editable
              focusLock={focusLock}
              onBlur={onBlur}
              onFocus={onFocus}
              onKeyDown={onKeyDown}
              onSubmit={onSubmit}
              placeholder={placeholder}
              renderBlock={renderBlock}
            />
          </div>

          <HStack
            align="center"
            data-ui="CommentInputActions"
            gap={1}
            justify="end"
            padding={1}
            xstyle={collapsed && styles.actionsCollapsed}
          >
            <TooltipDelayGroupProvider>
              {!mentionOptions.disabled && (
                <Button
                  aria-label={t('compose.mention-user-aria-label')}
                  data-testid="comment-input-mention-button"
                  disabled={readOnly}
                  icon={MentionIcon}
                  mode="bleed"
                  type="button"
                  onClick={handleMentionButtonClicked}
                  tooltipProps={{content: t('compose.mention-user-tooltip')}}
                />
              )}
              {onSubmit && (
                <>
                  {!mentionOptions.disabled && <MenuDivider {...stylex.props(styles.divider)} />}

                  <Button
                    aria-label={t('compose.send-comment-aria-label')}
                    data-testid="comment-input-send-button"
                    disabled={!canSubmit || !hasChanges || readOnly}
                    icon={SendIcon}
                    mode={hasChanges && canSubmit ? 'default' : 'bleed'}
                    onClick={onSubmit}
                    tone={hasChanges && canSubmit ? 'primary' : 'default'}
                    tooltipProps={{content: t('compose.send-comment-tooltip')}}
                  />
                </>
              )}
            </TooltipDelayGroupProvider>
          </HStack>
        </VStack>
      </StudioCard>
    </HStack>
  )
}
