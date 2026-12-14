import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {Text, Box, Flex, Icon} from '@sanity/ui'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'

export const OtherReferenceCount = (props: {totalCount: number; references: unknown[]}) => {
  const {t} = useTranslation(studioLocaleNamespace)
  const difference = props.totalCount - props.references.length

  if (!difference) {
    return null
  }

  return (
    <Box padding={2}>
      <Flex alignItems="center" flexWrap="wrap" gap={2}>
        <Text size={1} muted as="div" trim={true}>
          {t('document-group.delete.other-reference-count.title', {count: difference})}
        </Text>
        <Tooltip
          portal
          placement="top"
          content={t('document-group.delete.other-reference-count.tooltip')}
        >
          {/* Focusable, so the tooltip opens for keyboard users too, and named with its text */}
          <span
            tabIndex={0}
            role="img"
            aria-label={t('document-group.delete.other-reference-count.tooltip')}
            data-testid="other-reference-count-info"
          >
            <Icon icon={InfoOutlineIcon} size={1} muted aria-hidden style={{margin: '-0.375rem'}} />
          </span>
        </Tooltip>
      </Flex>
    </Box>
  )
}
