import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type Path} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {isDev} from '../../../../environment'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {Alert} from '../../../components/Alert'
import {Details} from '../../../components/Details'
import {FormField} from '../../../components/formField/FormField'
import {set} from '../../../patch/patch'
import {PatchEvent} from '../../../patch/PatchEvent'
import {type DuplicateKeysError} from '../../../store/types/memberErrors'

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
  path: Path
  error: DuplicateKeysError
  onChange: (patchEvent: PatchEvent) => void
}

export function DuplicateKeysAlert(props: Props) {
  const {error, onChange, path} = props

  const handleFixDuplicateKeys = useCallback(() => {
    onChange(
      PatchEvent.from(
        (error.duplicates || []).map(([index, key]) =>
          set(`${key}_deduped_${index}`, [index, '_key']),
        ),
      ),
    )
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
              onClick={handleFixDuplicateKeys}
              text={t('form.error.duplicate-keys-alert.generate-button.text')}
              tone="caution"
            />
          </div>
        }
        title={t('form.error.duplicate-keys-alert.title')}
      >
        <Text type="supporting" color="inherit" display="block" hasCapsize xstyle={styles.muted}>
          {t('form.error.duplicate-keys-alert.summary')}
        </Text>

        <Details
          marginTop={4}
          open={isDev}
          title={t('form.error.duplicate-keys-alert.details.title')}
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
              <Translate t={t} i18nKey="form.error.duplicate-keys-alert.details.description" />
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
                i18nKey="form.error.duplicate-keys-alert.details.additional-description"
              />
            </Text>
          </VStack>
          {/* TODO: render array items and highlight the items with duplicate keys (sc-26255) */}
        </Details>
      </Alert>
    </FormField>
  )
}
