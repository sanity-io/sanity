import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import isPlainObject from 'lodash-es/isPlainObject.js'

import {Button} from '../../../../../ui-components/button/Button'
import {isDev} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Alert} from '../../../components/Alert'
import {Details} from '../../../components/Details'
import {FormField} from '../../../components/formField/FormField'
import {unset} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type MixedArrayError} from '../../../store/types/memberErrors'

const styles = stylex.create({
  suffix: {
    display: 'flex',
    flexDirection: 'column',
    padding: primitives['--sanity-space-2'],
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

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
          <div {...stylex.props(styles.suffix)}>
            <Button
              onClick={handleRemoveNonObjectValues}
              text={t('form.error.mixed-array-alert.remove-button.text')}
              tone="critical"
            />
          </div>
        }
        title={t('form.error.mixed-array-alert.title')}
      >
        <Text type="supporting" color="inherit" display="block" hasCapsize xstyle={styles.muted}>
          {t('form.error.mixed-array-alert.summary')}
        </Text>

        <Details
          marginTop={4}
          open={isDev}
          title={t('form.error.mixed-array-alert.details.title')}
          tone="critical"
        >
          <VStack gap={3}>
            <Text
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              {t('form.error.mixed-array-alert.details.description')}
            </Text>
          </VStack>
          {/* TODO: render array items and highlight the wrong items (sc-26255) */}
        </Details>
      </Alert>
    </FormField>
  )
}
