import {toPlainText} from '@portabletext/react'
import {LinkRemovedIcon} from '@sanity/icons/LinkRemoved'
import {isPortableTextTextBlock} from '@sanity/types'
import {useMemo} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {Box, Flex, Icon, Text} from '../../../../ui-kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {commentsLocaleNamespace} from '../../i18n'
import {type CommentDocument} from '../../types'
import {blockQuoteStack} from './CommentsListItemReferencedValue.css'

function truncate(str: string, length = 250) {
  if (str.length <= length) return str
  return `${str.slice(0, length)}...`
}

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
      className={blockQuoteStack}
      data-has-referenced-value={hasReferencedValue ? '' : undefined}
      data-testid="comments-list-item-referenced-value"
      flexBasis="0%"
      flexGrow={1}
      flexDirection="column"
      padding={1}
      paddingLeft={2}
    >
      <Flex alignItems="flex-start">
        <Text size={1} muted as="div" trim={true}>
          {!hasReferencedValue && (
            <Tooltip content={tooltipText}>
              <Box display="inline" marginLeft={1} marginRight={2}>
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
