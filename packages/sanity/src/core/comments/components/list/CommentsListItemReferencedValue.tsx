import {toPlainText} from '@portabletext/react'
import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {LinkRemovedIcon} from '@sanity/icons/LinkRemoved'
import {isPortableTextTextBlock} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'

import {Text, Box, Flex, Icon} from '../../../../kit'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentDocument} from '../../types'

function truncate(str: string, length = 250) {
  if (str.length <= length) return str
  return `${str.slice(0, length)}...`
}

const styles = stylex.create({
  inlineBox: {
    display: 'inline',
  },
  blockQuote: {
    borderLeftColor: `light-dark(${primitives['--sanity-palette-gray-300']}, ${primitives['--sanity-palette-gray-700']})`,
    borderLeftStyle: 'solid',
    borderLeftWidth: 2,
    wordBreak: 'break-word',
  },
  blockQuoteReferenced: {
    borderLeftColor: `light-dark(${primitives['--sanity-palette-yellow-300']}, ${primitives['--sanity-palette-yellow-700']})`,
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
    <Flex
      as="blockquote"
      data-testid="comments-list-item-referenced-value"
      flexBasis="0%"
      flexGrow={1}
      flexDirection="column"
      padding={1}
      paddingLeft={2}
      xstyle={[styles.blockQuote, hasReferencedValue && styles.blockQuoteReferenced]}
    >
      <Flex alignItems="flex-start">
        <Text size={1} muted as="div" trim={true}>
          {!hasReferencedValue && (
            <Tooltip content={tooltipText}>
              <Box marginLeft={1} marginRight={2} xstyle={styles.inlineBox}>
                <Icon
                  size={1}
                  icon={LinkRemovedIcon}
                  style={{margin: '-0.375rem', display: 'inline'}}
                />
              </Box>
            </Tooltip>
          )}

          {resolvedValue}
        </Text>
      </Flex>
    </Flex>
  )
}
