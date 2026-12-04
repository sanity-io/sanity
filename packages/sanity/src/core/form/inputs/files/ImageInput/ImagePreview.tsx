import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {type Card} from '@sanity/ui'
import {type ComponentProps, useCallback, useEffect, useRef, useState} from 'react'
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
  const imgRef = useRef<HTMLImageElement>(null)
  const [isLoaded, setLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    const imgElement = imgRef.current
    // For cached images, `onLoad` may fire before this effect runs (during the
    // commit phase). Check if the image is already complete before resetting
    // the loading state to avoid getting stuck on the loading overlay.
    if (imgElement && imgElement.complete && imgElement.naturalWidth > 0) {
      setLoaded(true)
      setHasError(false)
    } else {
      setLoaded(false)
      setHasError(false)
    }
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- re-run when src changes even though we check imgRef
  }, [src])

  const onLoadChange = useCallback(() => {
    setLoaded(true)
    setHasError(false)
  }, [])

  const onErrorChange = useCallback(() => {
    setHasError(true)
    setLoaded(false)
  }, [])

  const showAccessWarning = hasError && accessPolicy === 'unknown'
  const showLoading = !isLoaded && !showAccessWarning

  return (
    <RatioBox {...rest} tone="transparent">
      {showAccessWarning && <AccessWarningOverlay />}
      {showLoading && <LoadingOverlay />}

      {src && (
        <img
          ref={imgRef}
          src={src}
          data-testid="hotspot-image-input"
          alt={props.alt}
          onLoad={onLoadChange}
          onError={onErrorChange}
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
