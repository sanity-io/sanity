import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {StudioCard} from '../../../astryx'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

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

const styles = stylex.create({
  root: {
    borderRadius: primitives['--sanity-radius-1'],
    overflow: 'hidden',
  },
  // `PREVIEW_SIZES.block.media.height` (33px) in rem: StyleX needs a value it can read at build time
  header: {
    boxSizing: 'border-box',
    height: '2.0625rem',
    position: 'relative',
    whiteSpace: 'nowrap',
    zIndex: 1,
  },
  title: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  statusBox: {
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-2'],
  },
  mediaCard: {
    boxSizing: 'border-box',
    display: 'flex',
    overflow: 'hidden',
    position: 'relative',
    // The checkered backdrop of a transparent image
    backgroundImage:
      'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
    backgroundSize: '16px 16px',
  },
  ratio: (percent: number) => ({paddingBottom: `${percent}%`}),
  mediaFill: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  description: {
    paddingBlock: primitives['--sanity-space-3'],
    paddingInline: primitives['--sanity-space-2'],
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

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
    <div {...stylex.props(styles.root)}>
      <VStack>
        <HStack
          align="center"
          paddingBlockEnd={3}
          paddingBlockStart={1}
          paddingInlineEnd={1}
          paddingInlineStart={2}
          xstyle={styles.header}
        >
          <VStack gap={2} xstyle={styles.title}>
            {(title || fallbackTitle) && (
              <Text
                as="div"
                color="inherit"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="label"
              >
                {title ? renderPreviewNode(title as any, 'block') : fallbackTitle}
              </Text>
            )}

            {subtitle && (
              <Text
                as="div"
                color="inherit"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="supporting"
                xstyle={styles.muted}
              >
                {renderPreviewNode(subtitle as any, 'block')}
              </Text>
            )}
          </VStack>

          <HStack gap={1} paddingInlineStart={1}>
            {status && (
              <div {...stylex.props(styles.statusBox)}>
                {renderPreviewNode(status as any, 'block')}
              </div>
            )}

            {actions as any}
          </HStack>
        </HStack>

        <StudioCard
          radius={2}
          tone="inherit"
          xstyle={[styles.mediaCard, styles.ratio(getRatio(mediaDimensions))]}
        >
          <span {...stylex.props(styles.mediaFill)}>
            <Media
              border={false}
              dimensions={mediaDimensions}
              layout="blockImage"
              media={media as any}
              radius={0}
              responsive
            />
          </span>
        </StudioCard>
      </VStack>

      {description && (
        <div {...stylex.props(styles.description)}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
            {renderPreviewNode(description as any, 'block')}
          </Text>
        </div>
      )}

      {children && <div>{children}</div>}
    </div>
  )
}
