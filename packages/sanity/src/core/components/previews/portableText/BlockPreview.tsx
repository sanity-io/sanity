import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {LinearProgress} from '../../progress/LinearProgress'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.block.media,
  aspect: 1,
  fit: 'crop',
  dpr: getDevicePixelRatio(),
}

const styles = stylex.create({
  // `PREVIEW_SIZES.block.media.height` (33px) in rem: StyleX needs a value it can read at build time
  header: {
    minHeight: '2.0625rem',
  },
  body: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  statusBox: {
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
export function BlockPreview(props: Omit<PreviewProps<'block'>, 'renderDefault'>) {
  const {
    actions,
    title,
    subtitle,
    description,
    mediaDimensions = DEFAULT_MEDIA_DIMENSIONS,
    media,
    progress,
    status,
    children,
  } = props

  const isUploading = typeof progress === 'number' && progress > -1

  return (
    <VStack data-testid="block-preview" gap={1}>
      <HStack align="center" data-testid="block-preview__header" xstyle={styles.header}>
        {media && <Media dimensions={mediaDimensions} layout="block" media={media as any} />}

        <VStack gap={3} paddingInlineStart={media ? 2 : 1} xstyle={styles.body}>
          <VStack gap={2}>
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="label"
            >
              {title ? renderPreviewNode(title, 'block') : 'Untitled'}
            </Text>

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
                {renderPreviewNode(subtitle, 'block')}
              </Text>
            )}
          </VStack>

          {description && (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="supporting"
              xstyle={styles.muted}
            >
              {renderPreviewNode(description, 'block')}
            </Text>
          )}

          {isUploading && <LinearProgress value={progress} />}
        </VStack>

        <HStack gap={1} paddingInlineStart={1}>
          {status && (
            <div {...stylex.props(styles.statusBox)}>{renderPreviewNode(status, 'block')}</div>
          )}

          {actions as any}
        </HStack>
      </HStack>

      {children && <div data-testid="block-preview__children">{children}</div>}
    </VStack>
  )
}
