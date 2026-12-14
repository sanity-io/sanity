import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {useMemo} from 'react'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Tooltip} from '../../../../ui-components/tooltip/Tooltip'
import {CircularProgress} from '../../progress/CircularProgress'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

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

const styles = stylex.create({
  padding: {
    padding: primitives['--sanity-space-2'],
  },
  root: {
    flexBasis: '0%',
    flexGrow: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  fill: {
    alignItems: 'center',
    bottom: 0,
    display: 'flex',
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  progressVeil: {
    '::before': {
      backgroundColor: 'var(--card-bg-color)',
      bottom: 0,
      content: '',
      display: 'block',
      left: 0,
      opacity: 0.75,
      position: 'absolute',
      right: 0,
      top: 0,
    },
  },
  progress: {
    position: 'relative',
    zIndex: 2,
  },
  tooltipContent: {
    // 200px
    maxWidth: '12.5rem',
  },
  paddingBottom: (value: string) => ({paddingBottom: value}),
})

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

  const tooltipContent = useMemo(() => {
    if (!title || !subtitle) {
      return null
    }

    return (
      <VStack gap={2} xstyle={styles.tooltipContent}>
        {title && (
          <Text as="div" color="inherit" hasCapsize justify="center" type="label">
            {renderPreviewNode(title, 'media')}
          </Text>
        )}

        {subtitle && (
          <Text as="div" color="secondary" hasCapsize justify="center" type="supporting">
            {renderPreviewNode(subtitle, 'media')}
          </Text>
        )}
      </VStack>
    )
  }, [subtitle, title])

  return (
    <div {...stylex.props(styles.padding)}>
      <div data-testid="media-preview" {...stylex.props(styles.root)}>
        <div {...stylex.props(styles.paddingBottom(`${100 / aspect}%`))} />

        <Tooltip content={tooltipContent} disabled={!tooltipContent} placement="top" portal>
          <div {...stylex.props(styles.fill)}>
            {isPlaceholder ? (
              <Skeleton height="100%" radius={2} width="100%" />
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
              <div {...stylex.props(styles.fill, styles.progressVeil)}>
                <div {...stylex.props(styles.progress)}>
                  <CircularProgress value={progress} />
                </div>
              </div>
            )}
          </div>
        </Tooltip>

        {children}
      </div>
    </div>
  )
}
