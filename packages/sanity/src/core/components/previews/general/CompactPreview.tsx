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
export type CompactPreviewProps = Omit<PreviewProps<'compact'>, 'renderDefault'>

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.compact.media,
  aspect: 1,
  fit: 'crop',
  dpr: getDevicePixelRatio(),
}

// `PREVIEW_SIZES.compact.media.height` (25px) in rem: StyleX needs a value it can read at build time
const MEDIA_SIZE = '1.5625rem'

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
  heading: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  status: {
    paddingInlineStart: primitives['--sanity-space-4'],
    paddingInlineEnd: primitives['--sanity-space-1'],
  },
  children: {
    marginInlineStart: primitives['--sanity-space-1'],
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

/**
 * @hidden
 * @beta
 */
export function CompactPreview(props: CompactPreviewProps) {
  const {children, isPlaceholder, media, status, title} = props

  const {t} = useTranslation()

  const statusNode = status && (
    <div data-testid="compact-preview__status" {...stylex.props(styles.status)}>
      {renderPreviewNode(status, 'compact')}
    </div>
  )

  if (isPlaceholder) {
    return (
      <HStack
        align="center"
        data-testid="default-preview"
        paddingBlock={1}
        paddingInlineEnd={2}
        paddingInlineStart={media ? 1 : 2}
        xstyle={styles.root}
      >
        <HStack align="center" gap={2} xstyle={styles.row}>
          {media && (
            <Skeleton
              height={PREVIEW_SIZES.compact.media.height}
              radius={2}
              width={PREVIEW_SIZES.compact.media.width}
            />
          )}

          <VStack data-testid="compact-preview__heading" gap={2} xstyle={styles.heading}>
            <TextLineSkeleton maxWidth={160} width="80%" />
          </VStack>

          {statusNode}
        </HStack>
      </HStack>
    )
  }

  return (
    <HStack
      align="center"
      data-testid="compact-preview"
      paddingBlock={1}
      paddingInlineEnd={2}
      paddingInlineStart={media ? 1 : 2}
      xstyle={styles.root}
    >
      <HStack align="center" gap={2} xstyle={styles.row}>
        {media && (
          <Media
            border={false}
            dimensions={DEFAULT_MEDIA_DIMENSIONS}
            layout="compact"
            media={media as any}
          />
        )}
        <VStack data-testid="compact-preview__header" gap={2} xstyle={styles.heading}>
          <Text
            as="div"
            color="inherit"
            hasCapsize
            hasTruncateTooltip={false}
            maxLines={1}
            type="label"
          >
            {title && renderPreviewNode(title, 'compact')}
            {!title && (
              <span {...stylex.props(styles.muted)}>{t('preview.default.title-fallback')}</span>
            )}
          </Text>
        </VStack>

        {statusNode}
      </HStack>

      {children && <div {...stylex.props(styles.children)}>{children}</div>}
    </HStack>
  )
}
