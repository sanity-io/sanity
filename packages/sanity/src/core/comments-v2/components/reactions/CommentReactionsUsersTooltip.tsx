import {type CurrentUser} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentPropsWithRef} from 'react'
import {type TextProps, Text, Box, Flex} from 'ui5'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {useUser} from '../../../store/user/hooks'
import {COMMENT_REACTION_EMOJIS} from '../../constants'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentReactionShortNames} from '../../types'
import {EmojiText} from './EmojiText.styled'

const styles = stylex.create({
  contentStack: {
    maxWidth: 180,
  },
  textGroup: {
    display: 'inline-block',
  },
  inlineText: {
    // `!important` is carried over from the original rule.
    display: 'inline-block !important',
    whiteSpace: 'break-spaces',
  },
  textBox: {
    lineHeight: 1,
    textAlign: 'center',
  },
})

const TEXT_SIZE: TextProps['size'] = 1

type InlineTextProps = TextProps<'div'> & Omit<ComponentPropsWithRef<'div'>, keyof TextProps<'div'>>

function InlineText(props: InlineTextProps) {
  const {className, ...rest} = props

  return (
    <Text
      {...rest}
      size={TEXT_SIZE}
      className={clsx(stylex.props(styles.inlineText).className, className)}
      as="div"
      trim={true}
    />
  )
}

const LEADING_NON_WHITESPACE_RE = /^\S+/

interface UserDisplayNameProps {
  currentUserId: string | null | undefined
  isFirst?: boolean
  userId: string
}

function UserDisplayName(props: UserDisplayNameProps): string {
  const {currentUserId, isFirst, userId} = props
  const [user] = useUser(userId)
  const {t} = useTranslation(commentsLocaleNamespace)

  const isCurrentUser = Boolean(currentUserId) && currentUserId === userId
  if (isCurrentUser) {
    const context = isFirst ? 'leading' : undefined
    return t('reactions.user-list.you', {context, replace: {name: user?.displayName}})
  }

  return user?.displayName || t('reactions.user-list.unknown-user-fallback-name')
}

interface CommentReactionsUsersTooltipProps {
  children: React.ReactNode
  currentUser: CurrentUser
  reactionName: CommentReactionShortNames
  userIds: string[]
}

export function CommentReactionsUsersTooltip(props: CommentReactionsUsersTooltipProps) {
  const {children, ...restProps} = props

  return (
    <Tooltip
      content={<CommentReactionsUsersTooltipContent {...restProps} />}
      placement="bottom"
      portal
    >
      <div>{children}</div>
    </Tooltip>
  )
}

function FormattedUserList({
  currentUserId,
  userIds,
}: {
  currentUserId: string | null | undefined
  userIds: string[]
}) {
  const listFormat = useListFormat({style: 'long', type: 'conjunction'})
  if (userIds.length === 0) return null

  /**
   * We need to do some surgery on the list: in some locales (such as en-US), the literal segments
   * can contain oxford commas, which we want to include as the part of the element preceeding it.
   * This ensures that we do not wrap to a new line that starts with a comma. In general, we should
   * not special case on _comma_ per se, but rather by the presence of a non-whitespace character.
   */
  const parts = listFormat.formatToParts(userIds)
  const elements: React.JSX.Element[] = []
  for (let i = 0; i < parts.length; i++) {
    const item = parts[i]

    if (item.type === 'literal') {
      // Add literals as-is - the next case will rewrite literals to exclude leading non-whitespace
      elements.push(<InlineText key={`literal-${i}`}>{item.value}</InlineText>)
      continue
    }

    const nextItem = parts[i + 1]
    const nextLeadsWithNonWhitespace =
      nextItem && nextItem.type === 'literal' && LEADING_NON_WHITESPACE_RE.test(nextItem.value)
    if (nextLeadsWithNonWhitespace) {
      // This is the 'oxford comma' case, where we want to include any leading non-whitespace from
      // the literal as trailing characters to the element we are currently adding.
      const [nonWhitespace = ''] = nextItem.value.match(LEADING_NON_WHITESPACE_RE) || []

      elements.push(
        // Key (value) is user ID, thus unique
        <div {...stylex.props(styles.textGroup)} key={item.value}>
          <InlineText weight="medium">
            <UserDisplayName currentUserId={currentUserId} isFirst={i === 0} userId={item.value} />
          </InlineText>
          <InlineText>{nonWhitespace}</InlineText>
        </div>,
      )

      // Rewrite the next item to not contain this leading non-whitespace
      nextItem.value = nextItem.value.slice(nonWhitespace.length)
      continue
    }

    // Literals have been taken care of and returns early, so the only remaining case is that we're
    // in an element that does _not_ have a leading non-whitespace literal following it.
    elements.push(
      // Key (value) is user ID, thus unique
      <InlineText key={item.value} weight="medium">
        <UserDisplayName currentUserId={currentUserId} isFirst={i === 0} userId={item.value} />
      </InlineText>,
    )
  }

  return elements
}

interface ReactionTooltipComponentProps {
  children?: React.ReactNode
  currentUserId: string | null | undefined
  reactionName: CommentReactionShortNames
  userIds: string[]
}

function UserList({currentUserId, userIds}: ReactionTooltipComponentProps) {
  return <FormattedUserList currentUserId={currentUserId} userIds={userIds} />
}

function ReactionName({reactionName}: ReactionTooltipComponentProps) {
  return <InlineText muted>{reactionName}</InlineText>
}

function ReactionText({children}: ReactionTooltipComponentProps) {
  return (
    <>
      <InlineText muted>{children}</InlineText> <wbr />{' '}
    </>
  )
}

function CommentReactionsUsersTooltipContent(
  props: Omit<CommentReactionsUsersTooltipProps, 'children'>,
) {
  const {currentUser, reactionName, userIds} = props
  const {t} = useTranslation(commentsLocaleNamespace)

  return (
    <Flex
      className={stylex.props(styles.contentStack).className}
      padding={1}
      flexDirection="column"
    >
      <Flex justifyContent="center" paddingBottom={2} paddingTop={1}>
        <EmojiText size={4}>{COMMENT_REACTION_EMOJIS[reactionName]}</EmojiText>
      </Flex>

      <Box className={stylex.props(styles.textBox).className}>
        <Translate
          t={t}
          i18nKey="reactions.users-reacted-with-reaction"
          values={{reactionName}}
          components={{UserList, ReactionName, Text: ReactionText}}
          componentProps={{
            currentUserId: currentUser.sanityUserId,
            reactionName,
            userIds,
          }}
        />
      </Box>
    </Flex>
  )
}
