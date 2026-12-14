import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import {getImageDimensions, isDefaultCrop, isDefaultHotspot} from '@sanity/asset-utils'
import {ImageIcon} from '@sanity/icons/Image'
import {createImageUrlBuilder} from '@sanity/image-url'
import * as stylex from '@stylexjs/stylex'
import {type SyntheticEvent, useMemo, useState} from 'react'

import {StudioCard} from '../../../../astryx'
import {mutedStyles} from '../../../../form/inputs/arrays/common/typography'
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

const styles = stylex.create({
  noImage: {
    alignSelf: 'stretch',
    flex: 1,
  },
  noImageBody: {
    height: '100%',
  },
  root: {
    flexBasis: '0%',
    flexGrow: 1,
    height: '100%',
  },
  imageBox: {
    flexBasis: '0%',
    flexGrow: 1,
    padding: primitives['--sanity-space-2'],
    paddingBottom: 0,
  },
  // Ideally the checkerboard component currently in the form builder should be made available and used here
  wrapper: {
    '::after': {
      bottom: 0,
      boxShadow: 'inset 0 0 0 1px var(--card-border-color)',
      content: '""',
      display: 'block',
      left: 0,
      pointerEvents: 'none',
      position: 'absolute',
      right: 0,
      top: 0,
    },
    'backgroundColor': primitives['--sanity-palette-gray-100'],
    'backgroundImage': `
      linear-gradient(45deg, ${primitives['--sanity-palette-gray-50']} 25%, transparent 25%),
      linear-gradient(-45deg, ${primitives['--sanity-palette-gray-50']} 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, ${primitives['--sanity-palette-gray-50']} 75%),
      linear-gradient(-45deg, transparent 75%, ${primitives['--sanity-palette-gray-50']} 75%)
    `,
    'backgroundPosition': '0 0, 0 8px, 8px -8px, -8px 0',
    'backgroundSize': '16px 16px',
    'height': '100%',
    'maxHeight': '190px',
    'position': 'relative',
  },
  changed: {
    opacity: 0.45,
  },
  image: {
    display: 'block',
    flex: 1,
    height: '100%',
    minHeight: 0,
    objectFit: 'contain',
    width: '100%',
  },
  removed: {
    opacity: 0.45,
  },
  error: {
    paddingBlock: primitives['--sanity-space-5'],
    textAlign: 'center',
  },
  hotspot: {
    display: 'block',
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
})

export const NoImagePreview = () => {
  const {t} = useTranslation()
  return (
    <StudioCard tone="transparent" padding={4} radius={2} xstyle={styles.noImage}>
      <HStack align="center" justify="center" xstyle={styles.noImageBody}>
        <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
          {t('changes.image.no-image-placeholder')}
        </Text>
      </HStack>
    </StudioCard>
  )
}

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
    <VStack xstyle={styles.root}>
      <div {...stylex.props(styles.imageBox)}>
        <VStack
          data-changed={is === 'from' && assetChanged ? '' : undefined}
          data-error={imageError ? '' : undefined}
          xstyle={[styles.wrapper, is === 'from' && assetChanged && styles.changed]}
        >
          {!assetIsDeleted && !imageError && (
            <img
              {...stylex.props(styles.image, metaAction === 'removed' && styles.removed)}
              src={imageSource.toString() || ''}
              alt={title}
              data-action={metaAction}
              onError={setImageError}
              width={dimensions.width}
              height={dimensions.height}
            />
          )}

          {(assetIsDeleted || imageError) && (
            <div {...stylex.props(styles.error)}>
              <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={mutedStyles.text}>
                {t(assetIsDeleted ? 'changes.image.deleted' : 'changes.image.error-loading-image')}
              </Text>
            </div>
          )}

          <HotspotCropSVG
            {...stylex.props(styles.hotspot)}
            crop={crop && !isDefaultCrop(crop) ? crop : undefined}
            diff={diff}
            hash={simpleHash(`${imageSource.toString() || ''}-${is}`)}
            hotspot={hotspot && !isDefaultHotspot(hotspot) ? hotspot : undefined}
            width={dimensions.width}
            height={dimensions.height}
          />
        </VStack>
      </div>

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
    </VStack>
  )
}
