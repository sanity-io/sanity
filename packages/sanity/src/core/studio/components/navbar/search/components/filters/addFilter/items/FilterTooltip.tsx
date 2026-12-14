import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import startCase from 'lodash-es/startCase.js'
import uniq from 'lodash-es/uniq.js'

import {Tooltip} from '../../../../../../../../../ui-components/tooltip/Tooltip'
import {StudioCard} from '../../../../../../../../astryx'
import {TextWithTone} from '../../../../../../../../components/textWithTone/TextWithTone'
import {mutedStyles} from '../../../../../../../../form/inputs/arrays/common/typography'
import {useSchema} from '../../../../../../../../hooks/useSchema'
import {useTranslation} from '../../../../../../../../i18n/hooks/useTranslation'
import {EMPTY_ARRAY} from '../../../../../../../../util/empty'
import {isNonNullable} from '../../../../../../../../util/isNonNullable'
import {truncateString} from '../../../../../../../../util/unicodeString'
import {useSearchState} from '../../../../contexts/search/useSearchState'
import {type SearchFieldDefinition} from '../../../../definitions/fields'
import {type SearchFilterDefinition} from '../../../../definitions/filters'
import {getSchemaField} from '../../../../utils/getSchemaField'
import {sanitizeFieldValue} from '../../../../utils/sanitizeField'

interface FilterTooltipProps {
  children: React.JSX.Element
  fieldDefinition?: SearchFieldDefinition
  filterDefinition: SearchFilterDefinition
  visible?: boolean
}

const MAX_VISIBLE_TYPES = 10

const styles = stylex.create({
  card: {
    maxWidth: '250px',
  },
  mono: {
    fontFamily: 'monospace',
  },
})

export function FilterTooltip({
  children,
  fieldDefinition,
  filterDefinition,
  visible,
}: FilterTooltipProps) {
  const {
    state: {documentTypesNarrowed},
  } = useSearchState()
  const {t} = useTranslation()

  const schema = useSchema()

  const fieldDefinitionDocumentTypeTitles = fieldDefinition?.documentTypes
    ? fieldDefinition.documentTypes
        .map((d) => {
          const defType = schema.get(d)
          return defType?.title || startCase(defType?.name)
        })
        .filter(isNonNullable)
        .sort()
    : EMPTY_ARRAY

  /**
   * Obtain the shared field description for the current field definition.
   * Return a description only if this field description is identical (and defined)
   * across all ALL associated fields.
   */
  let fieldDefinitionDescription: string | undefined
  if (fieldDefinition?.documentTypes) {
    const descriptions = fieldDefinition.documentTypes
      .map((d) => {
        const defType = schema.get(d)
        if (defType) {
          const field = getSchemaField(defType, fieldDefinition.fieldPath)
          // Sanitize schema descriptions (which may either be a string or React element)
          return field?.type.description && sanitizeFieldValue(field?.type.description)
        }
        return null
      })
      .filter(isNonNullable)
      .sort()

    const uniqueDescriptions = uniq(descriptions)
    if (uniqueDescriptions.length === 1) {
      fieldDefinitionDescription = uniqueDescriptions[0]
    }
  }

  return (
    <Tooltip
      content={
        <StudioCard tone="default" radius={2} xstyle={styles.card}>
          <VStack gap={5}>
            {/* Field name */}
            {fieldDefinition && (
              <VStack gap={3}>
                <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                  {t('search.filter-field-tooltip-name')}
                </Text>
                <TextWithTone size={1} tone="primary" truncate={1}>
                  <span {...stylex.props(styles.mono)}>{fieldDefinition?.name}</span>
                </TextWithTone>
              </VStack>
            )}

            {/* Field description */}
            {fieldDefinitionDescription && (
              <VStack gap={3}>
                <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                  {t('search.filter-field-tooltip-description')}
                </Text>
                <Text as="div" hasCapsize type="supporting" xstyle={mutedStyles.text}>
                  {truncateString(fieldDefinitionDescription, 256)}
                </Text>
              </VStack>
            )}

            {/* Filter description */}
            {filterDefinition?.description && (
              <Text as="div" hasCapsize type="supporting" xstyle={mutedStyles.text}>
                {truncateString(filterDefinition.description, 256)}
              </Text>
            )}

            {/* Field document titles */}
            {!documentTypesNarrowed.length && fieldDefinitionDocumentTypeTitles.length > 0 && (
              <VStack gap={2}>
                <HStack align="center" gap={1}>
                  <Text as="div" hasCapsize type="label" xstyle={mutedStyles.text}>
                    {t('search.filter-field-tooltip-used-in-document-types')}
                  </Text>
                  <StudioCard padding={1} radius={2} tone="transparent">
                    <Text as="div" hasCapsize type="supporting" xstyle={mutedStyles.text}>
                      {fieldDefinitionDocumentTypeTitles.length}
                    </Text>
                  </StudioCard>
                </HStack>
                <Text as="div" hasCapsize type="supporting" xstyle={mutedStyles.text}>
                  {fieldDefinitionDocumentTypeTitles.slice(0, MAX_VISIBLE_TYPES).join(', ')}
                  {fieldDefinitionDocumentTypeTitles?.length > MAX_VISIBLE_TYPES
                    ? ` +${fieldDefinitionDocumentTypeTitles.length - MAX_VISIBLE_TYPES} more`
                    : ''}
                </Text>
              </VStack>
            )}
          </VStack>
        </StudioCard>
      }
      disabled={!visible}
      fallbackPlacements={['left']}
      placement="right"
      portal
    >
      {children}
    </Tooltip>
  )
}
