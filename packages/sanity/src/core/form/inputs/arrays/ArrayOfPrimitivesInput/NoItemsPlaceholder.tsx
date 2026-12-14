import {type ArraySchemaType, type FormNodeValidation} from '@sanity/types'
import {Box, Text} from '@sanity/ui'

import {toneProps} from '../../../../../ui-components/tones/tones'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'

/**
 * Shows a placeholder for an empty array of primitives.
 *
 * @internal
 */
export function NoItemsPlaceholder({
  schemaType,
  validation,
}: {
  schemaType: ArraySchemaType
  validation?: FormNodeValidation[]
}) {
  const {t} = useTranslation()

  const hasErrors = validation?.some((v) => v.level === 'error')
  const tone = hasErrors ? 'critical' : undefined

  return (
    <Box padding={3} border radius={2} {...toneProps(tone ?? 'default')}>
      <Text align="center" muted size={1} as="div" trim={true} tone={tone}>
        {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
        {schemaType.placeholder || t('inputs.array.no-items-label')}
      </Text>
    </Box>
  )
}
