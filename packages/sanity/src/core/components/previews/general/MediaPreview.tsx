import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Box, Flex, Skeleton, Text, VStack} from '../../../../kit'
import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {CircularProgress} from '../../progress/CircularProgress'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

const styles = stylex.create({
  root: {position: 'relative'},
  media: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  skeleton: {
    width: '100%',
    height: '100%',
  },
  progress: {
    'position': {'default': 'absolute', ':is(*) > svg': 'relative'},
    'top': 0,
    'left': 0,
    'right': 0,
    'bottom': 0,
    'zIndex': {'default': null, ':is(*) > svg': 2},
    // The card colour, a little see-through, over the media
    '::before': {
      backgroundColor: 'var(--card-bg-color)',
      opacity: 0.75,
      content: '""',
      display: 'block',
      position: 'absolute',
      left: 0,
      top: 0,
      right: 0,
      bottom: 0,
    },
  },
  tooltipContent: {
    maxWidth: 200,
  },
})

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
      <VStack gap={2} xstyle={styles.tooltipContent}>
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
      </VStack>
    )
  }, [subtitle, title])

  return (
    <Box padding={2}>
      <Box
        data-testid="media-preview"
        flexBasis="0%"
        flexGrow={1}
        overflow="hidden"
        xstyle={styles.root}
      >
        <div style={STYLES_PADDER} />

        <Tooltip content={tooltipContent} disabled={!tooltipContent} placement="top" portal>
          <Flex alignItems="center" justifyContent="center" xstyle={styles.media}>
            {isPlaceholder ? (
              <Skeleton animated radius={2} xstyle={styles.skeleton} />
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
              <Flex alignItems="center" justifyContent="center" xstyle={styles.progress}>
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
