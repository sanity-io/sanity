import {useMemo} from 'react'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {LazyTooltip} from '../../../../ui-components/tooltip/LazyTooltip'
import {Box, Text} from '../../../../ui-kit'
import {CircularProgress} from '../../progress/CircularProgress'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'
import {
  MediaFlex,
  MediaSkeleton,
  ProgressFlex,
  RootBox,
  TooltipContentStack,
} from './MediaPreview.styled'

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
      <TooltipContentStack>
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
      </TooltipContentStack>
    )
  }, [subtitle, title])

  return (
    <Box padding={2}>
      <RootBox data-testid="media-preview" flexBasis="0%" flexGrow={1} overflow="hidden">
        <div style={STYLES_PADDER} />

        <LazyTooltip content={tooltipContent} disabled={!tooltipContent} placement="top" portal>
          <MediaFlex>
            {isPlaceholder ? (
              <MediaSkeleton />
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
              <ProgressFlex>
                <CircularProgress value={progress} />
              </ProgressFlex>
            )}
          </MediaFlex>
        </LazyTooltip>

        {children}
      </RootBox>
    </Box>
  )
}
