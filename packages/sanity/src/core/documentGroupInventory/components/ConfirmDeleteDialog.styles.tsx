import {InfoOutlineIcon} from '@sanity/icons/InfoOutline'
import {Inline, rem, useTheme_v2 as useThemeV2} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, type CSSProperties} from 'react'
import {Text, Box, Flex, Icon} from 'ui5'

import {Tooltip} from '../../../ui-components/tooltip/Tooltip'
import {useTranslation} from '../../i18n/hooks/useTranslation'
import {studioLocaleNamespace} from '../../i18n/localeNamespaces'
import {
  chevronWrapper,
  crossDatasetReferencesDetails,
  crossDatasetReferencesSummary,
  documentIdFlex,
  space1Var,
  space2Var,
  table,
} from './ConfirmDeleteDialog.styles.css'

export function ChevronWrapper(props: ComponentProps<typeof Box>) {
  const {className, ...rest} = props
  return <Box {...rest} className={clsx(chevronWrapper, className)} />
}

export function CrossDatasetReferencesDetails(props: ComponentProps<'details'>) {
  const {className, ...rest} = props
  return (
    <details
      {...rest}
      className={clsx(crossDatasetReferencesDetails, className)}
      data-cross-dataset-references=""
    />
  )
}

export function CrossDatasetReferencesSummary(props: ComponentProps<'summary'>) {
  const {className, ...rest} = props
  return <summary {...rest} className={clsx(crossDatasetReferencesSummary, className)} />
}

export function Table(props: ComponentProps<'table'>) {
  const {className, style, ...rest} = props
  const {space} = useThemeV2()

  return (
    <table
      {...rest}
      className={clsx(table, className)}
      style={
        {
          [space1Var]: String(rem(space[1])),
          [space2Var]: String(rem(space[2])),
          ...style,
        } as CSSProperties
      }
    />
  )
}

export function DocumentIdFlex(props: ComponentProps<typeof Flex>) {
  const {className, ...rest} = props
  return <Flex {...rest} className={clsx(documentIdFlex, className)} />
}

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
