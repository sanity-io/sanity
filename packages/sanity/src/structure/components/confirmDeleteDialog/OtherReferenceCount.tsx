import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {useTranslation} from 'sanity/i18n'
import {Box, Flex, Icon, Text} from '@sanity/ui'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {structureLocaleNamespace} from '../../i18n'

export const OtherReferenceCount = (props: {totalCount: number; references: unknown[]}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const difference = props.totalCount - props.references.length

  if (!difference) return null

  return (
    <Box padding={2}>
      <Flex alignItems="center" flexWrap="wrap" gap={2}>
        <Text size={1} muted as="div" trim={true}>
          {t('confirm-delete-dialog.other-reference-count.title', {count: difference})}
        </Text>

        <Tooltip
          portal
          placement="top"
          content={t('confirm-delete-dialog.other-reference-count.tooltip')}
        >
          <Icon size={1} icon={InfoOutlineIcon} style={{margin: '-0.375rem'}} />
        </Tooltip>
      </Flex>
    </Box>
  )
}
