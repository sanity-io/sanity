import {type Path} from '@sanity/types'
import isPlainObject from 'lodash-es/isPlainObject.js'

import {Button} from '../../../../../ui-components/button/Button'
import {Flex, Text, VStack} from '../../../../../ui-kit'
import {isDev} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Alert} from '../../../components/Alert'
import {Details} from '../../../components/Details'
import {FormField} from '../../../components/formField/FormField'
import {unset} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type MixedArrayError} from '../../../store/types/memberErrors'

interface Props {
  error: MixedArrayError
  onChange: (patchEvent: PatchEvent) => void
  path: Path
}
export function MixedArrayAlert(props: Props) {
  const {error, onChange, path} = props

  const handleRemoveNonObjectValues = () => {
    const nonObjectIndices = (error.value || [])
      .flatMap((item, index) => (isPlainObject(item) ? [] : [index]))
      .reverse()

    const patches = nonObjectIndices.map((index) => unset([index]))

    onChange(PatchEvent.from(patches))
  }

  const {t} = useTranslation()

  return (
    <FormField
      title={error.schemaType.title}
      description={error.schemaType.description}
      path={path}
    >
      <Alert
        status="error"
        suffix={
          <Flex padding={2} flexDirection="column">
            <Button
              onClick={handleRemoveNonObjectValues}
              text={t('form.error.mixed-array-alert.remove-button.text')}
              tone="critical"
            />
          </Flex>
        }
        title={t('form.error.mixed-array-alert.title')}
      >
        <Text as="p" muted size={1} trim={true} tone="critical">
          {t('form.error.mixed-array-alert.summary')}
        </Text>

        <Details
          marginTop={4}
          open={isDev}
          title={t('form.error.mixed-array-alert.details.title')}
          tone="critical"
        >
          <VStack gap={3}>
            <Text as="p" muted size={1} trim={true} tone="critical">
              {t('form.error.mixed-array-alert.details.description')}
            </Text>
          </VStack>
          {/* TODO: render array items and highlight the wrong items (sc-26255) */}
        </Details>
      </Alert>
    </FormField>
  )
}
