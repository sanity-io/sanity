import {type UploadState} from '@sanity/types'
import {Box, Code, Flex, Text} from '@sanity/ui'
import {clsx} from 'clsx'
import {useEffect} from 'react'

import {Button} from '../../../../../ui-components/button/Button'
import {toneProps} from '../../../../../ui-components/tones/tones'
import {LinearProgress} from '../../../../components/progress/LinearProgress'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {STALE_UPLOAD_MS} from '../constants'
import {ratioBox} from '../ImageInput/ImagePreview.css'
import {cardWrapper, codeWrapper, flexWrapper, leftSection} from './UploadProgress.css'

type Props = {
  uploadState: UploadState
  onCancel?: () => void
  onStale?: () => void
}
const elapsedMs = (date: string): number => new Date().getTime() - new Date(date).getTime()

function FileName({filename}: {children?: React.ReactNode; filename?: string}) {
  return (
    <Code className={codeWrapper} size={1} trim>
      {filename ? filename : '…'}
    </Code>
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
    <Box border className={clsx(ratioBox, cardWrapper, toneProps('primary').className)}>
      <Flex
        className={flexWrapper}
        padding={4}
        alignItems="center"
        justifyContent="space-between"
        height="100%"
        flexDirection="row"
        gap={2}
      >
        <Flex flexDirection="column" className={leftSection}>
          <Flex
            justifyContent="center"
            gap={[3, 3, 2, 2]}
            flexDirection={['column', 'column', 'row']}
          >
            <Text size={1} as="div" trim={true} style={{color: 'var(--card-fg-color)'}}>
              <Flex gap={2} flexWrap="wrap" alignItems="center">
                <Translate
                  t={t}
                  i18nKey="input.files.common.upload-progress"
                  components={{FileName}}
                  componentProps={{filename}}
                />
              </Flex>
            </Text>
          </Flex>

          <Box border marginTop={3} radius={5} tone="default">
            <LinearProgress value={uploadState.progress} />
          </Box>
        </Flex>

        {onCancel ? (
          <Button
            mode="ghost"
            onClick={onCancel}
            text={t('input.files.common.cancel-upload')}
            tone="critical"
          />
        ) : null}
      </Flex>
    </Box>
  )
}
