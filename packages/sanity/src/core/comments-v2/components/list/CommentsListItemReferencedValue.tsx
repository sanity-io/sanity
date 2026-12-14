import {HStack} from '@astryxdesign/core/HStack'
import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {toPlainText} from '@portabletext/react'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {LinkRemovedIcon} from '@sanity/icons/LinkRemoved'
import {isPortableTextTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentDocument} from '../../types'
import {textStyles} from '../textStyles'

function truncate(str: string, length = 250) {
  if (str.length <= length) return str
  return `${str.slice(0, length)}...`
}

// The border colours are the 300 / 700 steps of `@sanity/color`'s comments highlight hue (yellow)
// and gray, for the light and dark scheme
const styles = stylex.create({
  quote: {
    flexBasis: '0%',
    flexGrow: 1,
    margin: 0,
    paddingBlock: primitives['--sanity-space-1'],
    paddingInlineEnd: primitives['--sanity-space-1'],
    paddingInlineStart: primitives['--sanity-space-2'],
    wordBreak: 'break-word',
  },
  referenced: {
    borderLeftWidth: 2,
    borderLeftStyle: 'solid',
    borderLeftColor: 'light-dark(#f7d455, #653a0b)',
  },
  missing: {
    borderLeftWidth: 2,
    borderLeftStyle: 'solid',
    borderLeftColor: 'light-dark(#bbbdc9, #383d51)',
  },
  iconBox: {
    display: 'inline',
    marginInlineEnd: primitives['--sanity-space-2'],
    marginInlineStart: primitives['--sanity-space-1'],
  },
  icon: {
    display: 'inline',
    margin: '-0.375rem',
  },
})

interface CommentsListItemReferencedValueProps {
  hasReferencedValue: boolean | undefined
  value: CommentDocument['contentSnapshot']
}

export function CommentsListItemReferencedValue(props: CommentsListItemReferencedValueProps) {
  const {hasReferencedValue, value} = props

  const {t} = useTranslation(commentsLocaleNamespace)
  const tooltipText = t('list-item.missing-referenced-value-tooltip-content')

  const resolvedValue = useMemo(() => {
    if (Array.isArray(value) && value?.filter(isPortableTextTextBlock).length > 0) {
      const text = value?.map(toPlainText).join(' ')
      const truncated = truncate(text)

      return truncated
    }

    return null
  }, [value])

  if (!resolvedValue) return null

  return (
    <blockquote
      {...stylex.props(styles.quote, hasReferencedValue ? styles.referenced : styles.missing)}
      data-testid="comments-list-item-referenced-value"
    >
      <HStack align="start">
        <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={textStyles.muted}>
          {!hasReferencedValue && (
            <Tooltip content={tooltipText}>
              <span {...stylex.props(styles.iconBox)}>
                <Icon color="inherit" icon={LinkRemovedIcon} size="sm" xstyle={styles.icon} />
              </span>
            </Tooltip>
          )}

          {resolvedValue}
        </Text>
      </HStack>
    </blockquote>
  )
}
