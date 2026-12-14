import {type CurrentUser} from '@sanity/types'
import {Box, Flex, VStack} from '@sanity/ui'
import {clsx} from 'clsx'
import {useCallback} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {toneClassName} from '../../../../../ui-components/tones/tones'
import {TooltipDelayGroupProvider} from '../../../../../ui-components/tooltipDelayGroupProvider/TooltipDelayGroupProvider'
import {type AvatarSize} from '../../../../components/userAvatar/StudioAvatar'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useUser} from '../../../../store/user/hooks'
import {commentsLocaleNamespace} from '../../../i18n'
import {CommentsAvatar} from '../../avatars/CommentsAvatar'
import {MentionIcon} from '../../icons/MentionIcon'
import {SendIcon} from '../../icons/SendIcon'
import {type CommentInputRenderBlock} from './CommentInput'
import {avatarContainer, buttonDivider, editableWrap, rootCard} from './CommentInput.css'
import {Editable} from './Editable'
import {useCommentInput} from './useCommentInput'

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
    <div className={avatarContainer}>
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

      <Box
        className={clsx(toneClassName(readOnly ? 'transparent' : 'default'), rootCard)}
        id="comment-input-root"
        data-expand-on-focus={expandOnFocus && !canSubmit ? 'true' : 'false'}
        data-focused={focused ? 'true' : 'false'}
        flexBasis="0%"
        flexGrow={1}
        flexShrink={1}
      >
        <VStack>
          <Box
            className={editableWrap}
            data-ui="CommentInputEditableWrap"
            paddingX={1}
            paddingY={2}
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
                  {!mentionOptions.disabled && <div className={buttonDivider} role="separator" />}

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
      </Box>
    </Flex>
  )
}
