import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type FormNodeValidation} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {type ComponentProps} from 'react'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {useListFormat} from '../../../hooks/useListFormat'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {StatusIcon, type ValidationIconSize} from './ValidationStatusIcon'

const styles = stylex.create({
  statusIconWrapper: {
    left: '8px',
    position: 'relative',
    width: '25px',
  },
  styledStack: {
    maxWidth: '200px',
  },
  itemIcon: {
    flexShrink: 0,
    marginRight: primitives['--sanity-space-2'],
  },
  itemText: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
})

/** @internal */
export interface FormFieldValidationStatusProps {
  /**
   *
   * @hidden
   * @beta
   */
  validation?: FormNodeValidation[]
  /**
   *
   * @hidden
   * @beta
   */
  __unstable_showSummary?: boolean
  fontSize?: ValidationIconSize
  placement?: ComponentProps<typeof Tooltip>['placement']
}

const EMPTY_ARRAY: never[] = []

/**
 * @hidden
 * @internal */
export function FormFieldValidationStatus(props: FormFieldValidationStatusProps) {
  const {validation = EMPTY_ARRAY, __unstable_showSummary: showSummary, fontSize, placement} = props

  const hasErrors = validation.some((v) => v.level === 'error')
  const hasWarnings = validation.some((v) => v.level === 'warning')

  const status = hasErrors ? 'error' : hasWarnings ? 'warning' : 'info'

  return (
    <Tooltip
      content={
        <VStack xstyle={styles.styledStack} gap={3}>
          {showSummary && <FormFieldValidationSummary validation={validation} />}

          {!showSummary && (
            <>
              {validation.map((item, itemIndex) => (
                // oxlint-disable-next-line no-array-index-key
                <FormFieldValidationStatusItem key={itemIndex} validation={item} />
              ))}
            </>
          )}
        </VStack>
      }
      portal
      placement={placement}
      fallbackPlacements={['bottom', 'right', 'left']}
    >
      <div {...stylex.props(styles.statusIconWrapper)}>
        <StatusIcon size={fontSize} status={status} style={{margin: '-0.375rem'}} />
      </div>
    </Tooltip>
  )
}

function FormFieldValidationStatusItem(props: {validation: FormNodeValidation}) {
  const {validation} = props

  return (
    <HStack>
      <div {...stylex.props(styles.itemIcon)}>
        {/* The tooltip stays mounted while closed: its icons must not repeat the field's test id */}
        <StatusIcon
          data-testid={`input-validation-item-icon-${validation.level}`}
          size={1}
          status={validation.level}
          style={{margin: '-0.375rem'}}
        />
      </div>
      <div {...stylex.props(styles.itemText)}>
        <Text type="supporting" color="primary" display="block" hasCapsize>
          {validation.message}
        </Text>
      </div>
    </HStack>
  )
}

function FormFieldValidationSummary({validation}: {validation: FormNodeValidation[]}) {
  const {t} = useTranslation()
  const listFormatter = useListFormat()

  const errorCount = validation.reduce(
    (count, item) => (item.level === 'error' ? count + 1 : count),
    0,
  )
  const warningCount = validation.reduce(
    (count, item) => (item.level === 'warning' ? count + 1 : count),
    0,
  )

  const hasErrors = errorCount > 0
  const hasWarnings = warningCount > 0

  if (!hasErrors && !hasWarnings) {
    return null
  }

  const errorText = hasErrors && t('form.validation.summary.errors-count', {count: errorCount})
  const warningText =
    hasWarnings && t('form.validation.summary.warnings-count', {count: warningCount})

  return errorText && warningText ? (
    <Text type="supporting" color="primary" display="block" hasCapsize>
      {listFormatter.format([errorText, warningText])}
    </Text>
  ) : (
    <Text type="supporting" color="primary" display="block" hasCapsize>
      {errorText || warningText}
    </Text>
  )
}
