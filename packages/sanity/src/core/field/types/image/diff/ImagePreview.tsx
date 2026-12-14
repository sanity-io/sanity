import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {getImageDimensions, isDefaultCrop, isDefaultHotspot} from '@sanity/asset-utils'
import {ImageIcon} from '@sanity/icons/Image'
import {createImageUrlBuilder} from '@sanity/image-url'
import * as stylex from '@stylexjs/stylex'
import {type SyntheticEvent, useMemo, useState} from 'react'

import {Box, Card, Flex, Text} from '../../../../../kit'
import {useClient} from '../../../../hooks/useClient'
import {useTranslation} from '../../../../i18n/hooks/useTranslation'
import {useDocumentValues} from '../../../../store/document/hooks/useDocumentValues'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../../../studioClient'
import {MetaInfo} from '../../../diff/components/MetaInfo'
import {getDeviceDpr, simpleHash} from './helpers'
import {HotspotCropSVG} from './HotspotCropSVG'
import {type ImagePreviewProps, type MinimalAsset} from './types'

const ASSET_FIELDS = ['originalFilename']

// To trigger error state, change `src` attribute to random string ("foo")
// To trigger slow loading, use a throttling proxy (charles) or browser devtools

// To trigger deleted state, set `id` to valid, non-existant image asset ID,
// eg: 'image-1217bc35db5030739b7be571c79d3c401551911d-300x200-png'

export const NoImagePreview = () => {
  const {t} = useTranslation()
  return (
    <Card flex={1} tone="transparent" padding={4} radius={2} height="stretch">
      <Flex alignItems="center" justifyContent="center" height="100%">
        <Text size={1} muted as="div" trim={true}>
          {t('changes.image.no-image-placeholder')}
        </Text>
      </Flex>
    </Card>
  )
}

const styles = stylex.create({
  imageWrapper: {
    'height': '100%',
    'maxHeight': 190,
    'position': 'relative',
    // Ideally the checkerboard component currently in the form builder should be made available and used here
    'backgroundColor': primitives['--sanity-palette-gray-100'],
    'backgroundImage': `linear-gradient(45deg, ${primitives['--sanity-palette-gray-50']} 25%, transparent 25%), linear-gradient(-45deg, ${primitives['--sanity-palette-gray-50']} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${primitives['--sanity-palette-gray-50']} 75%), linear-gradient(-45deg, transparent 75%, ${primitives['--sanity-palette-gray-50']} 75%)`,
    'backgroundSize': '16px 16px',
    'backgroundPosition': '0 0, 0 8px, 8px -8px, -8px 0',
    '::after': {
      content: '""',
      display: 'block',
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
      pointerEvents: 'none',
    },
  },
  imageWrapperChanged: {
    opacity: 0.45,
  },
  image: {
    display: 'block',
    flex: 1,
    minHeight: 0,
    objectFit: 'contain',
    width: '100%',
    height: '100%',
  },
  imageRemoved: {
    opacity: 0.45,
  },
  hotspotSvg: {
    display: 'block',
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
})

export function ImagePreview(props: ImagePreviewProps): React.JSX.Element {
  const {id, action, diff, hotspot, crop, is} = props
  const {t} = useTranslation()
  const client = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const [imageError, setImageError] = useState<SyntheticEvent<HTMLImageElement>>()
  const {value: asset} = useDocumentValues<MinimalAsset>(id, ASSET_FIELDS)
  const dimensions = getImageDimensions(id)
  const imageBuilder = useMemo(() => createImageUrlBuilder(client), [client])

  // undefined = still loading, null = its gone
  const assetIsDeleted = asset === null

  const title = asset && asset.originalFilename
  const imageSource = imageBuilder
    .image(id)
    .height(190) // Should match container max-height
    .dpr(getDeviceDpr())
    .fit('max')

  const assetChanged = diff.fromValue?.asset?._ref !== diff.toValue?.asset?._ref

  let printAction
  if (action && action !== 'changed') {
    printAction = t(action === 'added' ? 'changes.added-label' : 'changes.removed-label')
  }

  const metaAction = action === 'changed' ? undefined : action

  return (
    <Flex flexDirection="column" height="100%" flexBasis="0%" flexGrow={1}>
      <Box flexBasis="0%" flexGrow={1} padding={2} paddingBottom={0}>
        <Flex
          xstyle={[
            styles.imageWrapper,
            is === 'from' && assetChanged && styles.imageWrapperChanged,
          ]}
          flexDirection="column"
          data-changed={is === 'from' && assetChanged ? '' : undefined}
          data-error={imageError ? '' : undefined}
        >
          {!assetIsDeleted && !imageError && (
            <img
              {...stylex.props(styles.image, metaAction === 'removed' && styles.imageRemoved)}
              src={imageSource.toString() || ''}
              alt={title}
              data-action={metaAction}
              onError={setImageError}
              width={dimensions.width}
              height={dimensions.height}
            />
          )}

          {(assetIsDeleted || imageError) && (
            <Box paddingY={5}>
              <Text size={1} muted align="center" as="div" trim={true}>
                {t(assetIsDeleted ? 'changes.image.deleted' : 'changes.image.error-loading-image')}
              </Text>
            </Box>
          )}

          <div>
            <HotspotCropSVG
              {...stylex.props(styles.hotspotSvg)}
              crop={crop && !isDefaultCrop(crop) ? crop : undefined}
              diff={diff}
              hash={simpleHash(`${imageSource.toString() || ''}-${is}`)}
              hotspot={hotspot && !isDefaultHotspot(hotspot) ? hotspot : undefined}
              width={dimensions.width}
              height={dimensions.height}
            />
          </div>
        </Flex>
      </Box>

      <MetaInfo
        title={title || t('changes.image.meta-info-fallback-title')}
        icon={ImageIcon}
        markRemoved={assetChanged && is === 'from'}
      >
        {printAction ? (
          <div>{printAction}</div>
        ) : (
          <div>
            {dimensions.width} × {dimensions.height}
          </div>
        )}
      </MetaInfo>
    </Flex>
  )
}
