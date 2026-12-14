import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {LinearProgress} from '../../progress/LinearProgress'
import {Media} from '../_common/Media'
import {TextLineSkeleton} from '../_common/TextLineSkeleton'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'

/**
 * @hidden
 * @beta
 */
export interface DefaultPreviewProps extends Omit<PreviewProps<'default'>, 'renderDefault'> {
  styles?: {
    root?: string
    placeholder?: string
    media?: string
    heading?: string
    title?: string
    subtitle?: string
    hasSubtitle?: string
    mediaString?: string
    status?: string
    children?: string
  }
}

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.default.media,
  aspect: 1,
  fit: 'crop',
  dpr: getDevicePixelRatio(),
}

// `PREVIEW_SIZES.default.media.height` (33px) in rem: StyleX needs a value it can read at build time
const MEDIA_SIZE = '2.0625rem'

const styles = stylex.create({
  root: {
    boxSizing: 'content-box',
    height: MEDIA_SIZE,
  },
  row: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  // The media, status and children keep their own size
  fixed: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
  },
  status: {
    padding: primitives['--sanity-space-1'],
  },
  heading: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

const SKELETON_DELAY = 300
/**
 * @hidden
 * @beta
 */
export function DefaultPreview(props: DefaultPreviewProps) {
  const {
    title,
    subtitle,
    media,
    status,
    isPlaceholder,
    children,
    styles: classNames,
    progress,
  } = props
  const {t} = useTranslation()
  const rootClassName = clsx(classNames?.root, Boolean(subtitle) && classNames?.hasSubtitle)
  const isUploading = typeof progress === 'number' && progress > -1

  const statusNode = status && (
    <div className={classNames?.status} data-testid="default-preview__status">
      {renderPreviewNode(status, 'default')}
    </div>
  )

  if (isPlaceholder) {
    // `subtitle` is `undefined` while the value is still loading (both rows), `null` when the
    // resolved value has none (a lazy preview component loading in front of it), so the
    // placeholder has the rows the preview will have.
    const showSubtitleSkeleton = subtitle === undefined || Boolean(subtitle)

    return (
      <HStack
        align="center"
        className={classNames?.placeholder}
        data-testid="default-preview"
        padding={2}
        paddingInlineStart={media ? 2 : 3}
        xstyle={styles.root}
      >
        <HStack align="center" gap={2} xstyle={styles.row}>
          {media && (
            <div {...stylex.props(styles.fixed)}>
              <Skeleton
                height={PREVIEW_SIZES.default.media.height}
                radius={1}
                width={PREVIEW_SIZES.default.media.width}
              />
            </div>
          )}

          <VStack data-testid="default-preview__heading" gap={2} xstyle={styles.heading}>
            <TextLineSkeleton maxWidth={160} width="80%" />
            {showSubtitleSkeleton && <TextLineSkeleton maxWidth={120} width="60%" />}
          </VStack>

          <div {...stylex.props(styles.fixed, styles.status)}>{statusNode}</div>
        </HStack>
      </HStack>
    )
  }

  return (
    <HStack
      align="center"
      className={rootClassName}
      data-testid="default-preview"
      padding={2}
      paddingInlineStart={media ? 2 : 3}
      xstyle={styles.root}
    >
      <HStack align="center" gap={2} xstyle={styles.row}>
        {media && (
          <div {...stylex.props(styles.fixed)}>
            <Media
              dimensions={DEFAULT_MEDIA_DIMENSIONS}
              layout="default"
              media={media as any}
              styles={classNames}
            />
          </div>
        )}

        <VStack
          className={classNames?.heading}
          data-testid="default-preview__header"
          gap={2}
          xstyle={styles.heading}
        >
          {isUploading && <LinearProgress value={progress} />}
          {!isUploading && (
            <>
              <Text
                as="div"
                className={classNames?.title}
                color="inherit"
                hasCapsize
                hasTruncateTooltip={false}
                maxLines={1}
                type="label"
              >
                {title && renderPreviewNode(title, 'default')}
                {!title && (
                  <span {...stylex.props(styles.muted)}>{t('preview.default.title-fallback')}</span>
                )}
              </Text>

              {subtitle && (
                <Text
                  as="div"
                  className={classNames?.subtitle}
                  color="inherit"
                  hasCapsize
                  hasTruncateTooltip={false}
                  maxLines={1}
                  type="supporting"
                  xstyle={styles.muted}
                >
                  {renderPreviewNode(subtitle, 'default')}
                </Text>
              )}
            </>
          )}
        </VStack>

        <div {...stylex.props(styles.fixed, styles.status)}>{statusNode}</div>

        {children && <div className={classNames?.children}>{children}</div>}
      </HStack>
    </HStack>
  )
}
