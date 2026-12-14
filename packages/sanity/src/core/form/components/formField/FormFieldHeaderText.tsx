import {Badge} from '@astryxdesign/core/Badge'
import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type DeprecatedProperty, type FormNodeValidation} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {memo, type ReactNode} from 'react'

import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {createDescriptionId} from '../../members/common/createDescriptionId'
import {FormFieldValidationStatus} from './FormFieldValidationStatus'

const styles = stylex.create({
  titleRow: {
    paddingBlock: primitives['--sanity-space-1'],
  },
  label: {
    display: 'flex',
    minWidth: 0,
  },
  untitled: {
    color: semantic['--sanity-color-surface-default-muted-fg'],
  },
  suffix: {
    marginLeft: primitives['--sanity-space-2'],
  },
  // Prevent the block size of appended elements (such as the deprecated field badge) affecting
  // the intrinsic block size of the label, while still allowing the inline size (width) to
  // expand naturally to fit its content.
  labelSuffix: {
    height: 0,
    overflow: 'visible',
  },
  toneDefault: {color: semantic['--sanity-color-surface-default-fg']},
  tonePrimary: {color: semantic['--sanity-color-badge-primary-fg']},
  tonePositive: {color: semantic['--sanity-color-badge-positive-fg']},
  toneCaution: {color: semantic['--sanity-color-badge-caution-fg']},
  toneCritical: {color: semantic['--sanity-color-badge-critical-fg']},
  toneSuggest: {color: semantic['--sanity-color-badge-suggest-fg']},
})

const TONE_STYLES = {
  default: styles.toneDefault,
  primary: styles.tonePrimary,
  positive: styles.tonePositive,
  caution: styles.toneCaution,
  critical: styles.toneCritical,
  suggest: styles.toneSuggest,
} as const

/** @internal */
export interface FormFieldHeaderTextProps {
  /**
   *
   * @hidden
   * @beta
   */
  validation?: FormNodeValidation[]
  description?: ReactNode
  /**
   * The unique ID used to target the actual input element
   */
  inputId?: string
  title?: ReactNode
  deprecated?: DeprecatedProperty
  /**
   * Additional content to be rendered alongside the title
   */
  suffix?: ReactNode
  tone?: 'default' | 'primary' | 'positive' | 'caution' | 'critical' | 'suggest'
  /**
   * The CSS anchor name of the title row, so the start gutter can line a mark up with it.
   */
  labelAnchorName?: string
}

const EMPTY_ARRAY: never[] = []

/**
 * @hidden
 * @internal */
export const FormFieldHeaderText = memo(function FormFieldHeaderText(
  props: FormFieldHeaderTextProps,
) {
  const {
    description,
    inputId,
    title,
    deprecated,
    validation = EMPTY_ARRAY,
    suffix,
    tone,
    labelAnchorName,
  } = props
  const {t} = useTranslation()
  const hasValidations = validation.length > 0

  const toneStyle = tone ? TONE_STYLES[tone] : undefined

  return (
    <VStack gap={3}>
      <HStack
        align="center"
        xstyle={styles.titleRow}
        style={labelAnchorName ? {anchorName: labelAnchorName} : undefined}
      >
        <HStack align="center">
          <label htmlFor={inputId} {...stylex.props(styles.label)}>
            <Text type="label" display="block" hasCapsize xstyle={toneStyle}>
              {title || (
                <span {...stylex.props(styles.untitled)}>
                  {t('form.field.untitled-field-label')}
                </span>
              )}
            </Text>
          </label>
        </HStack>

        {suffix && (
          <div {...stylex.props(styles.suffix)} data-testid="form-field-suffix">
            {suffix}
          </div>
        )}

        {(deprecated || hasValidations) && (
          <HStack align="center" xstyle={styles.labelSuffix}>
            {deprecated && (
              <div {...stylex.props(styles.suffix)}>
                <Badge
                  data-testid={`deprecated-badge-${title}`}
                  variant="warning"
                  label={t('form.field.deprecated-label')}
                />
              </div>
            )}

            {hasValidations && (
              <div {...stylex.props(styles.suffix)}>
                <FormFieldValidationStatus
                  data-testid={`input-validation-icon-error`}
                  fontSize={1}
                  placement="top"
                  validation={validation}
                />
              </div>
            )}
          </HStack>
        )}
      </HStack>

      {deprecated && (
        <TextWithTone data-testid={`deprecated-message-${title}`} tone="caution" size={1}>
          {deprecated.reason}
        </TextWithTone>
      )}

      {description && (
        <Text
          type="supporting"
          id={createDescriptionId(inputId, description)}
          display="block"
          hasCapsize
          xstyle={toneStyle}
        >
          {description}
        </Text>
      )}
    </VStack>
  )
})
