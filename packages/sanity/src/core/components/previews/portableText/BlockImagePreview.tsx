import {Box, Flex, Text, VStack} from '@sanity/ui'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {rem} from '../../../../ui-components/hooks/units'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'
import {headerFlex, mediaCard} from './BlockImagePreview.css'

/**
 * @hidden
 * @beta
 */
export type BlockImagePreviewProps = Omit<PreviewProps<'blockImage'>, 'renderDefault'>

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.blockImage.media,
  fit: 'fillmax',
  dpr: getDevicePixelRatio(),
}

const getRatio = (dimensions: PreviewMediaDimensions) => {
  const {height, width} = dimensions

  if (!height || !width) {
    return 1
  }

  return (height / width) * 100
}

/**
 * @hidden
 * @beta
 */
export function BlockImagePreview(props: BlockImagePreviewProps) {
  const {
    actions,
    title,
    subtitle,
    description,
    fallbackTitle = 'Untitled',
    mediaDimensions = DEFAULT_MEDIA_DIMENSIONS,
    media,
    children,
    status,
  } = props

  return (
    <Box overflow="hidden" radius={1}>
      <VStack>
        <Flex
          alignItems="center"
          className={headerFlex}
          height={rem(PREVIEW_SIZES.block.media.height)}
          paddingBottom={3}
          paddingLeft={2}
          paddingRight={1}
          paddingTop={1}
          position="relative"
          zIndex={1}
        >
          <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
            {(title || fallbackTitle) && (
              <Text
                size={1}
                truncate={1}
                weight="medium"
                as="div"
                trim={true}
                style={{color: 'var(--card-fg-color)'}}
              >
                {title ? renderPreviewNode(title as any, 'block') : fallbackTitle}
              </Text>
            )}

            {subtitle && (
              <Text
                muted
                size={1}
                truncate={1}
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                {renderPreviewNode(subtitle as any, 'block')}
              </Text>
            )}
          </Flex>

          <Flex gap={1} paddingLeft={1}>
            {status && (
              <Box paddingX={2} paddingY={3}>
                {renderPreviewNode(status as any, 'block')}
              </Box>
            )}

            {actions as any}
          </Flex>
        </Flex>

        <Flex
          className={mediaCard}
          overflow="hidden"
          position="relative"
          radius={2}
          style={{'--media-card-ratio': getRatio(mediaDimensions)}}
        >
          <Media
            border={false}
            dimensions={mediaDimensions}
            layout="blockImage"
            media={media as any}
            radius={0}
            responsive
          />
        </Flex>
      </VStack>

      {description && (
        <Box paddingX={2} paddingY={3}>
          <Text muted size={1} as="div" trim={true} style={{color: 'var(--card-muted-fg-color)'}}>
            {renderPreviewNode(description as any, 'block')}
          </Text>
        </Box>
      )}

      {children && <div>{children}</div>}
    </Box>
  )
}
