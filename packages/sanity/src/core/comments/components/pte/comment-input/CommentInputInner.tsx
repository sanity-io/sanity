import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {type AvatarSize, Card, Box, Flex, VStack} from '../../../../../kit'
import {Button} from '../../../../../ui-components/button/Button'
import {TooltipDelayGroupProvider} from '../../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useUser} from '../../../../store/user/hooks'
import {commentsLocaleNamespace} from '../../../i18n'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'
import {MentionIcon} from '../../icons/MentionIcon'
import {SendIcon} from '../../icons/SendIcon'
import {type CommentInputRenderBlock} from './CommentInput'
import {Editable} from './Editable'
import {useCommentInput} from './useCommentInput'

const INPUT_BORDER_WIDTH = primitives['--sanity-size-border-width']

const styles = stylex.create({
  editableWrap: {
    maxHeight: '20vh',
    overflowY: 'auto',
  },
  // The wrap keeps a minimum height of one line once the input is in use
  editableWrapExpanded: {
    minHeight: {default: null, [stylex.when.ancestor(':focus-within')]: '1em'},
  },
  editableWrapFixed: {
    minHeight: '1em',
  },
  divider: {
    backgroundColor: 'var(--card-border-color)',
    borderStyle: 'none',
    flexShrink: 0,
    height: 20,
    marginBlock: 0,
    marginInline: 0,
    width: 1,
  },
  root: {
    '--input-box-shadow': {
      'default': `inset 0 0 0 ${INPUT_BORDER_WIDTH} ${semantic['--sanity-color-input-default-enabled-border']}`,
      ':hover': `inset 0 0 0 ${INPUT_BORDER_WIDTH} ${semantic['--sanity-color-input-default-hovered-border']}`,
    },
    'borderRadius': primitives['--sanity-radius-2'],
    'boxShadow': 'var(--input-box-shadow)',
  },
  rootFocused: {
    '--input-box-shadow': {
      'default': `inset 0 0 0 ${INPUT_BORDER_WIDTH} ${semantic['--sanity-color-input-default-enabled-border']}`,
      ':hover': `inset 0 0 0 ${INPUT_BORDER_WIDTH} ${semantic['--sanity-color-input-default-hovered-border']}`,
      ':focus-within': `inset 0 0 0 ${INPUT_BORDER_WIDTH} var(--card-focus-ring-color)`,
    },
  },
  // The input is collapsed to a placeholder until it, or something in it, has focus
  rootCollapsed: {
    backgroundColor: {'default': 'transparent', ':focus-within': 'var(--card-bg-color)'},
    boxShadow: {'default': 'none', ':focus-within': 'var(--input-box-shadow)'},
  },
  actionsCollapsed: {
    display: {default: 'none', [stylex.when.ancestor(':focus-within')]: 'flex'},
  },
  avatarContainer: {
    alignItems: 'center',
    display: 'flex',
    minHeight: primitives['--sanity-size-avatar-1'],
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
  const collapsible = Boolean(expandOnFocus && !canSubmit)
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

  return (
    <Flex alignItems="flex-start" gap={2}>
      {avatar}

      <Card
        id="comment-input-root"
        data-expand-on-focus={collapsible ? 'true' : 'false'}
        data-focused={focused ? 'true' : 'false'}
        flex={1}
        sizing="border"
        tone={readOnly ? 'transparent' : 'default'}
        xstyle={[
          stylex.defaultMarker(),
          styles.root,
          focused && styles.rootFocused,
          collapsible && styles.rootCollapsed,
        ]}
      >
        <VStack>
          <Box
            data-ui="CommentInputEditableWrap"
            paddingX={1}
            paddingY={2}
            xstyle={[
              styles.editableWrap,
              collapsible ? styles.editableWrapExpanded : styles.editableWrapFixed,
            ]}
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
          </Box>

          <Flex
            alignItems="center"
            data-ui="CommentInputActions"
            gap={1}
            justifyContent="flex-end"
            padding={1}
            xstyle={collapsible && styles.actionsCollapsed}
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
                  {!mentionOptions.disabled && <hr {...stylex.props(styles.divider)} />}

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
          </Flex>
        </VStack>
      </Card>
    </Flex>
  )
}
