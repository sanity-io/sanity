import {CodeBlock} from '@astryxdesign/core/CodeBlock'
import {VStack} from '@astryxdesign/core/VStack'
import {type InvalidValueResolution} from '@portabletext/editor'
import {media, primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {useTelemetry} from '@sanity/telemetry/react'
import * as stylex from '@stylexjs/stylex'
import {useCallback} from 'react'

import {Button} from '../../../../ui-components/button/Button'
import {TextWithTone} from '../../../components/textWithTone/TextWithTone'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Translate} from '../../../i18n/Translate'
import {
  PortableTextInvalidValueIgnore,
  PortableTextInvalidValueResolve,
} from '../../__telemetry__/form.telemetry'
import {Alert} from '../../components/Alert'

const styles = stylex.create({
  suffix: {
    display: 'flex',
    flexDirection: 'column',
    padding: primitives['--sanity-space-2'],
  },
  buttons: {
    display: 'grid',
    gap: primitives['--sanity-space-1'],
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      [media.media0]: 'repeat(2, minmax(0, 1fr))',
    },
  },
  disclaimer: {
    padding: primitives['--sanity-space-3'],
  },
  codeBlock: {
    minWidth: 0,
  },
})

interface InvalidValueProps {
  onChange: (...args: any[]) => any
  onIgnore: () => void
  readOnly?: boolean
  resolution: InvalidValueResolution
}

export function InvalidValue(props: InvalidValueProps) {
  const {onChange, onIgnore, resolution, readOnly} = props
  const telemetry = useTelemetry()

  const {t} = useTranslation()

  const handleAction = useCallback(() => {
    if (resolution) {
      onChange({type: 'mutation', patches: resolution.patches})
      telemetry.log(PortableTextInvalidValueResolve, {
        PTEInvalidValueId: resolution.i18n.description,
        PTEInvalidValueDescription: resolution.description,
      })
    }
  }, [onChange, resolution, telemetry])

  const handleOnIgnore = useCallback(() => {
    telemetry.log(PortableTextInvalidValueIgnore)
    onIgnore()
  }, [onIgnore, telemetry])

  if (!resolution) return null

  return (
    <Alert
      title={<>{t('inputs.portable-text.invalid-value.title')}</>}
      suffix={
        <div {...stylex.props(styles.suffix)}>
          {resolution.action && (
            <div {...stylex.props(styles.buttons)}>
              <Button
                mode="ghost"
                onClick={handleOnIgnore}
                text={t('inputs.portable-text.invalid-value.ignore-button.text')}
              />
              {!readOnly && (
                <Button
                  onClick={handleAction}
                  text={t(resolution.i18n.action, resolution.i18n.values ?? {})}
                  tone="caution"
                />
              )}
            </div>
          )}

          <div {...stylex.props(styles.disclaimer)}>
            {resolution.action && (
              <TextWithTone muted size={1} tone="caution">
                {t('inputs.portable-text.invalid-value.action-disclaimer')}
              </TextWithTone>
            )}
          </div>
        </div>
      }
    >
      <VStack gap={3}>
        <TextWithTone muted size={1} tone="caution">
          <Translate t={t} i18nKey={resolution.i18n.description} values={resolution.i18n.values} />
        </TextWithTone>

        <CodeBlock
          code={JSON.stringify(resolution.item, null, 2)}
          hasCopyButton={false}
          hasLanguageLabel={false}
          language="json"
          size="sm"
          width="100%"
          xstyle={styles.codeBlock}
        />
      </VStack>
    </Alert>
  )
}
