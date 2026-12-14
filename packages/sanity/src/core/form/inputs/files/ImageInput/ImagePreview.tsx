import {Icon} from '@astryxdesign/core/Icon'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import * as stylex from '@stylexjs/stylex'
import {useCallback, useState} from 'react'

import {type StudioCardProps} from '../../../../astryx'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {mutedStyles} from '../../arrays/common/typography'
import {type AssetAccessPolicy} from '../types'
import {imagePreviewStyles, Overlay, RatioBox} from './ImagePreview.styled'

const styles = stylex.create({
  overlayBody: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  warningIcon: {
    color: 'var(--card-icon-color)',
    fontSize: '1.5em',
  },
})

interface ImagePreviewProps {
  alt: string
  accessPolicy?: AssetAccessPolicy
  readOnly?: boolean
  src?: string
}

export function ImagePreview(props: Omit<StudioCardProps, 'xstyle'> & ImagePreviewProps) {
  const {accessPolicy = 'public', readOnly: _readOnly, src, ...rest} = props
  // Keyed by src so a load that fires before effects run can't be reset; another src reads as loading.
  const [result, setResult] = useState<{src: string; status: 'loaded' | 'error'} | null>(null)
  const status = result && result.src === src ? result.status : 'loading'

  const handleLoad = useCallback(() => {
    if (src) setResult({src, status: 'loaded'})
  }, [src])

  const handleError = useCallback(() => {
    if (src) setResult({src, status: 'error'})
  }, [src])

  const showAccessWarning = status === 'error' && accessPolicy === 'unknown'
  const showLoading = status !== 'loaded' && !showAccessWarning

  return (
    <RatioBox {...rest} tone="transparent">
      {showAccessWarning && <AccessWarningOverlay />}
      {showLoading && <LoadingOverlay />}

      {src && (
        <img
          {...stylex.props(imagePreviewStyles.image)}
          src={src}
          data-testid="hotspot-image-input"
          alt={props.alt}
          onLoad={handleLoad}
          onError={handleError}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </RatioBox>
  )
}

function LoadingOverlay() {
  return (
    <Overlay padding={3} tone="transparent">
      <VStack align="center" justify="center" xstyle={styles.overlayBody}>
        <LoadingBlock showText />
      </VStack>
    </Overlay>
  )
}

function AccessWarningOverlay() {
  const {t} = useTranslation()

  return (
    <Overlay padding={3} tone="critical" border>
      <VStack align="center" gap={2} justify="center" xstyle={styles.overlayBody}>
        <div {...stylex.props(imagePreviewStyles.errorIcon)}>
          <Icon color="inherit" icon={WarningOutlineIcon} size="lg" xstyle={styles.warningIcon} />
        </div>
        <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
          {t('inputs.image.error.possible-access-restriction')}
        </Text>
      </VStack>
    </Overlay>
  )
}
