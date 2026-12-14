import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'
import {useTranslation} from 'sanity/i18n'

import {Box, Icon, Inline, Text} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {structureLocaleNamespace} from '../../i18n'

export const confirmDeleteDialogBodyStyles = stylex.create({
  chevronWrapper: {
    marginLeft: 'auto',
    transform: {
      default: null,
      [stylex.when.ancestor(':is([open])')]: 'rotate(180deg)',
    },
  },
  details: {
    flex: 'none',
  },
  summary: {
    'listStyle': 'none',
    '::-webkit-details-marker': {
      display: 'none',
    },
  },
  table: {
    width: '100%',
    textAlign: 'left',
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: primitives['--sanity-space-2'],
    paddingRight: primitives['--sanity-space-2'],
    borderCollapse: 'collapse',
  },
  th: {
    padding: primitives['--sanity-space-1'],
  },
  td: {
    paddingTop: 0,
    paddingBottom: 0,
    paddingLeft: primitives['--sanity-space-1'],
    paddingRight: primitives['--sanity-space-1'],
  },
  lastColumn: {
    textAlign: 'right',
  },
  documentIdFlex: {
    minHeight: 33,
  },
})

export const OtherReferenceCount = (props: {totalCount: number; references: unknown[]}) => {
  const {t} = useTranslation(structureLocaleNamespace)
  const difference = props.totalCount - props.references.length

  if (!difference) return null

  return (
    <Box padding={2}>
      <Inline gap={2}>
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
      </Inline>
    </Box>
  )
}
