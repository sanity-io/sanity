import {type DeprecatedProperty, type FormNodeValidation} from '@sanity/types'
import {Badge, Text, Box, Flex, VStack, type TextProps} from '@sanity/ui'
import {memo, type ReactNode} from 'react'

import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {createDescriptionId} from '../../members/common/createDescriptionId'
import {labelSuffix} from './FormFieldHeaderText.css'
import {FormFieldValidationStatus} from './FormFieldValidationStatus'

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
  tone?: TextProps['tone']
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

  return (
    <VStack gap={3}>
      <Flex
        alignItems="center"
        paddingY={1}
        style={labelAnchorName ? {anchorName: labelAnchorName} : undefined}
      >
        <Flex alignItems="center">
          <Text as="label" htmlFor={inputId} weight="medium" size={1} trim={true} tone={tone}>
            {title || (
              <span style={{color: 'var(--card-muted-fg-color)'}}>
                {t('form.field.untitled-field-label')}
              </span>
            )}
          </Text>
        </Flex>

        {suffix && (
          <Box marginLeft={2} data-testid="form-field-suffix">
            {suffix}
          </Box>
        )}

        {(deprecated || hasValidations) && (
          <Flex alignItems="center" className={labelSuffix}>
            {deprecated && (
              <Box marginLeft={2}>
                <Badge
                  data-testid={`deprecated-badge-${title}`}
                  text={t('form.field.deprecated-label')}
                  tone="caution"
                />
              </Box>
            )}

            {hasValidations && (
              <Box marginLeft={2}>
                <FormFieldValidationStatus
                  data-testid={`input-validation-icon-error`}
                  fontSize={1}
                  placement="top"
                  validation={validation}
                />
              </Box>
            )}
          </Flex>
        )}
      </Flex>

      {deprecated && (
        <TextWithTone data-testid={`deprecated-message-${title}`} tone="caution" size={1}>
          {deprecated.reason}
        </TextWithTone>
      )}

      {description && (
        <Text
          muted
          size={1}
          id={createDescriptionId(inputId, description)}
          as="div"
          trim={true}
          tone={tone}
        >
          {description}
        </Text>
      )}
    </VStack>
  )
})
