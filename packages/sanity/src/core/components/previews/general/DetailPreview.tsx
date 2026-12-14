import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Media} from '../_common/Media'
import {TextLineSkeleton} from '../_common/TextLineSkeleton'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

/**
 * @hidden
 * @beta
 */
export type DetailPreviewProps = PreviewProps<'detail'>

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.detail.media,
  fit: 'crop',
  aspect: 1,
  dpr: getDevicePixelRatio(),
}

const styles = stylex.create({
  // `PREVIEW_SIZES.detail.media.height` (73px) in rem: StyleX needs a value it can read at build time
  root: {
    boxSizing: 'border-box',
    height: '4.5625rem',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  status: {
    marginInlineStart: primitives['--sanity-space-3'],
    paddingInlineEnd: primitives['--sanity-space-1'],
    whiteSpace: 'nowrap',
  },
  descriptionBox: {
    marginTop: primitives['--sanity-space-1'],
  },
  description: {
    color: 'var(--card-muted-fg-color)',
    // Two lines of the text size
    maxHeight: `calc(${primitives['--sanity-font-text-1-line-height']} * 2)`,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

/**
 * @hidden
 * @beta
 */
export function DetailPreview(props: DetailPreviewProps) {
  const {
    title,
    subtitle,
    description,
    mediaDimensions = DEFAULT_MEDIA_DIMENSIONS,
    media,
    status,
    children,
    isPlaceholder,
  } = props
  const {t} = useTranslation()

  const statusNode = status && (
    <div {...stylex.props(styles.status)}>{renderPreviewNode(status, 'detail')}</div>
  )

  if (isPlaceholder) {
    // `subtitle` is `undefined` while the value is still loading (both rows), `null` when the
    // resolved value has none (a lazy preview component loading in front of it), so the
    // placeholder has the rows the preview will have.
    const showSubtitleSkeleton = subtitle === undefined || Boolean(subtitle)

    return (
      <HStack
        align="center"
        data-testid="detail-preview"
        paddingBlock={2}
        paddingInlineEnd={2}
        paddingInlineStart={media ? 2 : 3}
        xstyle={styles.root}
      >
        <HStack align="center" gap={3} xstyle={styles.grow}>
          {media && (
            <Skeleton
              data-testid="detail-preview__media"
              height={PREVIEW_SIZES.detail.media.height}
              radius={2}
              width={PREVIEW_SIZES.detail.media.width}
            />
          )}

          <HStack align="center" data-testid="detail-preview__header" xstyle={styles.grow}>
            <VStack gap={2} xstyle={styles.grow}>
              <TextLineSkeleton maxWidth={160} width="80%" />
              {showSubtitleSkeleton && <TextLineSkeleton maxWidth={120} width="60%" />}
              {description && (
                <div {...stylex.props(styles.descriptionBox)}>
                  <TextLineSkeleton maxWidth={180} width="90%" />
                </div>
              )}
            </VStack>
          </HStack>

          {statusNode}
        </HStack>
      </HStack>
    )
  }

  return (
    <HStack
      align="center"
      data-testid="detail-preview"
      paddingBlock={2}
      paddingInlineEnd={2}
      paddingInlineStart={media ? 2 : 3}
      xstyle={styles.root}
    >
      <HStack align="center" gap={3} xstyle={styles.grow}>
        {media && <Media dimensions={mediaDimensions} layout="detail" media={media as any} />}

        <HStack align="center" data-testid="detail-preview__header" xstyle={styles.grow}>
          <VStack gap={2} xstyle={styles.grow}>
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="label"
            >
              {title && renderPreviewNode(title, 'detail')}
              {!title && <>{t('preview.default.title-fallback')}</>}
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
                {renderPreviewNode(subtitle, 'detail')}
              </Text>
            )}

            {description && (
              <div {...stylex.props(styles.descriptionBox)}>
                <Text
                  as="div"
                  color="inherit"
                  hasTruncateTooltip={false}
                  maxLines={2}
                  type="supporting"
                  xstyle={styles.description}
                >
                  {renderPreviewNode(description, 'detail')}
                </Text>
              </div>
            )}
          </VStack>

          {statusNode}
        </HStack>

        {children}
      </HStack>
    </HStack>
  )
}
