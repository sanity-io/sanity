import {type UploadState} from '@sanity/types'
import {Card, Inline} from '@sanity/ui'
import * as stylex from '@stylexjs/stylex'
import {useEffect} from 'react'
import {Code, Text, Flex} from 'ui5'

import {Button} from '../../../../../ui-components/button/Button'
import {LinearProgress} from '../../../../components/progress/LinearProgress'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {Translate} from '../../../../i18n/Translate'
import {STALE_UPLOAD_MS} from '../constants'
import {CardWrapper, FlexWrapper, LeftSection} from './UploadProgress.styled'

// StyleX has no descendant selectors, so the ellipsis styles of the `code` element the `Code`
// renders sit on the `pre` around it, which holds nothing else
const styles = stylex.create({
  codeWrapper: {
    position: 'relative',
    width: '100%',
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 200,
    color: 'var(--card-code-fg-color)',
    backgroundColor: 'var(--card-code-bg-color)',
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
    <Code className={stylex.props(styles.codeWrapper).className} size={1} trim>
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
    <CardWrapper tone="primary" border>
      <FlexWrapper
        padding={4}
        alignItems="center"
        justifyContent="space-between"
        height="100%"
        flexDirection="row"
        gap={2}
      >
        <LeftSection>
          <Flex
            justifyContent="center"
            gap={[3, 3, 2, 2]}
            flexDirection={['column', 'column', 'row']}
          >
            <Text size={1} as="div" trim={true} style={{color: 'var(--card-fg-color)'}}>
              <Inline gap={2}>
                <Translate
                  t={t}
                  i18nKey="input.files.common.upload-progress"
                  components={{FileName}}
                  componentProps={{filename}}
                />
              </Inline>
            </Text>
          </Flex>

          <Card border marginTop={3} radius={5}>
            <LinearProgress value={uploadState.progress} />
          </Card>
        </LeftSection>

        {onCancel ? (
          <Button
            mode="ghost"
            onClick={onCancel}
            text={t('input.files.common.cancel-upload')}
            tone="critical"
          />
        ) : null}
      </FlexWrapper>
    </CardWrapper>
  )
}
