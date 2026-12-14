import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import {randomKey} from '@sanity/util/content'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {isDev} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {Alert} from '../../../components/Alert'
import {Details} from '../../../components/Details'
import {FormField} from '../../../components/formField/FormField'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type MissingKeysError} from '../../../store/types/memberErrors'
import {getMissingKeyPatches} from './missingKeyPatches'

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
  error: MissingKeysError
  onChange: (patchEvent: PatchEvent) => void
  path: Path
}

export function MissingKeysAlert(props: Props) {
  const {error, onChange, path} = props
  const handleFixMissingKeys = useCallback(() => {
    onChange(PatchEvent.from(getMissingKeyPatches(error.value || [], randomKey)))
  }, [error, onChange])

  const {t} = useTranslation()

  return (
    <FormField
      title={error.schemaType.title}
      description={error.schemaType.description}
      path={path}
    >
      <Alert
        status="warning"
        suffix={
          <div {...stylex.props(styles.suffix)}>
            <Button
              onClick={handleFixMissingKeys}
              text={t('form.error.missing-keys-alert.add-button.text')}
              tone="caution"
            />
          </div>
        }
        title={t('form.error.missing-keys-alert.title')}
      >
        <Text type="supporting" color="inherit" display="block" hasCapsize xstyle={styles.muted}>
          {t('form.error.missing-keys-alert.summary')}
        </Text>

        <Details
          marginTop={4}
          open={isDev}
          title={t('form.error.missing-keys-alert.details.title')}
          tone="caution"
        >
          <VStack gap={3}>
            <Text
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              <Translate t={t} i18nKey="form.error.missing-keys-alert.details.description" />
            </Text>

            <Text
              type="supporting"
              color="inherit"
              display="block"
              hasCapsize
              xstyle={styles.muted}
            >
              <Translate
                t={t}
                i18nKey="form.error.missing-keys-alert.details.additional-description"
              />
            </Text>
          </VStack>
        </Details>
        {/* TODO: render array items and highlight the items with missing key */}
      </Alert>
    </FormField>
  )
}
