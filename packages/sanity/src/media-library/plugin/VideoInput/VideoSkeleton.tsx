import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {ResetIcon} from '@sanity/icons/Reset'
import * as stylex from '@stylexjs/stylex'

import {mutedStyles} from '../../../core/form/inputs/arrays/common/typography'
import {useTranslation} from '../../../core/i18n/hooks/useTranslation'
import {Button} from '../../../ui-components/button/Button'
import {mediaLibraryLocaleNamespace} from '../i18n'
import {RatioBox} from './styles'

const styles = stylex.create({
  fill: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
})

interface VideoSkeletonProps {
  error?: Error
  retry?: () => void
  aspectRatio?: number
}

export function VideoSkeleton({error, retry, aspectRatio}: VideoSkeletonProps) {
  const {t} = useTranslation(mediaLibraryLocaleNamespace)
  const ratio = aspectRatio ?? 16 / 9

  return (
    <RatioBox
      aspectRatio={ratio}
      isPortrait={ratio < 0.75}
      tone={error ? 'critical' : 'transparent'}
    >
      {error ? (
        <VStack align="center" gap={3} justify="center" padding={5} xstyle={styles.fill}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
            {error.message || t('video-error.description')}
          </Text>
          {retry && (
            <Button
              icon={ResetIcon}
              mode="ghost"
              text={t('video-error.retry-button.text')}
              onClick={retry}
            />
          )}
        </VStack>
      ) : (
        <div {...stylex.props(styles.fill)}>
          <Skeleton height="100%" radius={1} width="100%" />
        </div>
      )}
    </RatioBox>
  )
}
