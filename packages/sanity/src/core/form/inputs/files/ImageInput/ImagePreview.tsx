import {WarningOutlineIcon} from '@sanity/icons/WarningOutline'
import {Box, Flex, Icon, Text} from '@sanity/ui'
import {clsx} from 'clsx'
import {type ComponentProps, useCallback, useState} from 'react'

import {toneProps} from '../../../../../ui-components/tones/tones'
import {LoadingBlock} from '../../../../components/loadingBlock/LoadingBlock'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {type AssetAccessPolicy} from '../types'
import {errorIconWrapper, flexOverlay, overlay, ratioBox} from './ImagePreview.css'

interface ImagePreviewProps {
  alt: string
  accessPolicy?: AssetAccessPolicy
  readOnly?: boolean
  src?: string
}

export function ImagePreview(props: Omit<ComponentProps<typeof Box>, 'tone'> & ImagePreviewProps) {
  const {accessPolicy = 'public', alt, className, readOnly: _readOnly, src, ...rest} = props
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
    <Box {...rest} className={clsx(ratioBox, toneProps('transparent').className, className)}>
      {showAccessWarning && <AccessWarningOverlay />}
      {showLoading && <LoadingOverlay />}

      {src && (
        <img
          src={src}
          data-testid="hotspot-image-input"
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </Box>
  )
}

function LoadingOverlay() {
  return (
    <Box padding={3} className={clsx(overlay, toneProps('transparent').className)}>
      <Flex
        className={flexOverlay}
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
      >
        <LoadingBlock showText />
      </Flex>
    </Box>
  )
}

function AccessWarningOverlay() {
  const {t} = useTranslation()

  return (
    <Box padding={3} tone="critical" border className={overlay}>
      <Flex
        className={flexOverlay}
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap={2}
      >
        <div className={errorIconWrapper}>
          <Icon
            icon={WarningOutlineIcon}
            style={{color: 'var(--card-icon-color)', fontSize: '1.5em'}}
          />
        </div>
        <Text muted size={1} as="div" trim={true} tone="critical">
          {t('inputs.image.error.possible-access-restriction')}
        </Text>
      </Flex>
    </Box>
  )
}
