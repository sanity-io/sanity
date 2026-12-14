import {Box, Flex, Text} from '@sanity/ui'
import {useMemo} from 'react'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Skeleton} from '../../../../ui-components/skeleton/Skeleton'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {CircularProgress} from '../../progress/CircularProgress'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'
import {progressFlex, tooltipContentStack} from './MediaPreview.css'

/**
 * @hidden
 * @beta
 */
export type MediaPreviewProps = Omit<PreviewProps<'media'>, 'renderDefault'>

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.media.media,
  aspect: 1,
  fit: 'crop',
  dpr: getDevicePixelRatio(),
}

/**
 * @hidden
 * @beta
 */
export function MediaPreview(props: MediaPreviewProps) {
  const {
    media,
    mediaDimensions = DEFAULT_MEDIA_DIMENSIONS,
    children,
    isPlaceholder,
    progress = -1,
    subtitle,
    title,
    withBorder = true,
    withRadius = true,
  } = props

  const aspect = mediaDimensions.aspect || 1

  const STYLES_PADDER = useMemo(() => ({paddingBottom: `${100 / aspect}%`}), [aspect])

  const tooltipContent = useMemo(() => {
    if (!title || !subtitle) {
      return null
    }

    return (
      <Flex className={tooltipContentStack} flexDirection="column" gap={2}>
        {title && (
          <Text align="center" size={1} weight="medium" as="div" trim={true}>
            {renderPreviewNode(title, 'media')}
          </Text>
        )}

        {subtitle && (
          <Text align="center" muted size={1} as="div" trim={true}>
            {renderPreviewNode(subtitle, 'media')}
          </Text>
        )}
      </Flex>
    )
  }, [subtitle, title])

  return (
    <Box padding={2}>
      <Box
        data-testid="media-preview"
        flexBasis="0%"
        flexGrow={1}
        overflow="hidden"
        position="relative"
      >
        <div style={STYLES_PADDER} />

        <Tooltip content={tooltipContent} disabled={!tooltipContent} placement="top" portal>
          <Flex alignItems="center" inset={0} justifyContent="center" position="absolute">
            {isPlaceholder ? (
              <Skeleton animated height="100%" radius={2} width="100%" />
            ) : (
              <Media
                border={withBorder}
                dimensions={mediaDimensions}
                layout="media"
                media={media as any}
                radius={withRadius ? 1 : 0}
                responsive
              />
            )}

            {typeof progress === 'number' && progress > -1 && (
              <Flex
                alignItems="center"
                className={progressFlex}
                inset={0}
                justifyContent="center"
                position="absolute"
              >
                <CircularProgress value={progress} />
              </Flex>
            )}
          </Flex>
        </Tooltip>

        {children}
      </Box>
    </Box>
  )
}
