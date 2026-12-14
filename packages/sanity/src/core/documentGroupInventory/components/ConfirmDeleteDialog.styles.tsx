import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import * as stylex from '@stylexjs/stylex'

import {Box, Icon, Inline, Text} from '../../../kit'
import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'

export const confirmDeleteDialogStyles = stylex.create({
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
  const {t} = useTranslation(studioLocaleNamespace)
  const difference = props.totalCount - props.references.length

  if (!difference) {
    return null
  }

  return (
    <Box padding={2}>
      <Inline gap={2}>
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
      </Inline>
    </Box>
  )
}
