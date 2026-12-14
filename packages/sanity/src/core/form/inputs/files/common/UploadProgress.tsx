import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {type UploadState} from '@sanity/types'
import * as stylex from '@stylexjs/stylex'
import {useEffect} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {StudioCard} from '../../../../astryx'
import {LinearProgress} from '../../../../components/progress/LinearProgress'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {STALE_UPLOAD_MS} from '../constants'
import {RatioBox} from '../ImageInput/ImagePreview.styled'

const styles = stylex.create({
  body: {
    boxSizing: 'border-box',
    height: '100%',
    overflow: 'clip',
    padding: primitives['--sanity-space-4'],
    textOverflow: 'ellipsis',
  },
  leftSection: {
    position: 'relative',
    width: '60%',
  },
  heading: {
    display: 'flex',
    justifyContent: 'center',
  },
  progress: {
    marginTop: primitives['--sanity-space-3'],
  },
  fileName: {
    position: 'relative',
    width: '100%',
  },
  code: {
    backgroundColor: 'var(--card-code-bg-color)',
    color: 'var(--card-code-fg-color)',
    display: 'block',
    maxWidth: 200,
    overflow: 'hidden',
    position: 'relative',
    textOverflow: 'ellipsis',
  },
})

type Props = {
  uploadState: UploadState
  onCancel?: () => void
  onStale?: () => void
}
const elapsedMs = (date: string): number => new Date().getTime() - new Date(date).getTime()

function FileName({filename}: {children?: React.ReactNode; filename?: string}) {
  return (
    <span {...stylex.props(styles.fileName)}>
      <Text as="span" color="inherit" hasCapsize type="code" xstyle={styles.code}>
        {filename ? filename : '…'}
      </Text>
    </span>
  )
}

export function UploadProgress({uploadState, onCancel, onStale}: Props) {
  const filename = uploadState.file.name

  useEffect(() => {
    if (elapsedMs(uploadState.updatedAt) > STALE_UPLOAD_MS) {
      onStale?.()
    }
  }, [uploadState.updatedAt, onStale])

  const {t} = useTranslation()
  return (
    <RatioBox border tone="primary">
      <HStack align="center" gap={2} justify="between" xstyle={styles.body}>
        <VStack xstyle={styles.leftSection}>
          <div {...stylex.props(styles.heading)}>
            <Text as="div" color="inherit" hasCapsize type="supporting">
              <HStack gap={2} wrap="wrap">
                <Translate
                  t={t}
                  i18nKey="input.files.common.upload-progress"
                  components={{FileName}}
                  componentProps={{filename}}
                />
              </HStack>
            </Text>
          </div>

          <StudioCard border radius={5} xstyle={styles.progress}>
            <LinearProgress value={uploadState.progress} />
          </StudioCard>
        </VStack>

        {onCancel ? (
          <Button
            mode="ghost"
            onClick={onCancel}
            text={t('input.files.common.cancel-upload')}
            tone="critical"
          />
        ) : null}
      </HStack>
    </RatioBox>
  )
}
