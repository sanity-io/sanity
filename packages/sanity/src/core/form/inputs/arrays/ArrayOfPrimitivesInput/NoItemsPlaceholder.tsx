import {Text} from '@astryxdesign/core/Text'
import {type ArraySchemaType, type FormNodeValidation} from '@sanity/types'

import {StudioCard} from '../../../../astryx'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {mutedStyles} from '../common/typography'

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
  const tone: 'critical' | undefined = hasErrors ? 'critical' : undefined

  return (
    <StudioCard padding={3} border radius={2} tone={tone}>
      <Text display="block" type="supporting" justify="center" hasCapsize xstyle={mutedStyles.text}>
        {/* oxlint-disable-next-line no-deprecated -- will fix in follow up PR */}
        {schemaType.placeholder || t('inputs.array.no-items-label')}
      </Text>
    </StudioCard>
  )
}
