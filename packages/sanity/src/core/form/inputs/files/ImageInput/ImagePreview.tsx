import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type Card} from '@sanity/ui'
import {type ComponentProps, useCallback, useState} from 'react'
import {Icon, Text} from 'ui5'

import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type AssetAccessPolicy} from '../types'
import {ErrorIconWrapper, FlexOverlay, Overlay, RatioBox} from './ImagePreview.styled'

interface ImagePreviewProps {
  alt: string
  accessPolicy?: AssetAccessPolicy
  src?: string
}

export function ImagePreview(props: ComponentProps<typeof Card> & ImagePreviewProps) {
  const {accessPolicy = 'public', src, ...rest} = props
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
      <FlexOverlay flexDirection="column" alignItems="center" justifyContent="center">
        <LoadingBlock showText />
      </FlexOverlay>
    </Overlay>
  )
}

function AccessWarningOverlay() {
  const {t} = useTranslation()

  return (
    <Overlay padding={3} tone="critical" border>
      <FlexOverlay flexDirection="column" alignItems="center" justifyContent="center" gap={2}>
        <ErrorIconWrapper>
          <Icon
            icon={WarningOutlineIcon}
            style={{color: 'var(--card-icon-color)', fontSize: '1.5em'}}
          />
        </ErrorIconWrapper>
        <Text muted size={1} as="div" trim={true} tone="critical">
          {t('inputs.image.error.possible-access-restriction')}
        </Text>
      </FlexOverlay>
    </Overlay>
  )
}
