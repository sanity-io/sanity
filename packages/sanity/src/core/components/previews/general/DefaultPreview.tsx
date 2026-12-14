import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Box, Flex, Skeleton, Text, TextSkeleton} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {LinearProgress} from '../../progress/LinearProgress'
import {Media} from '../_common/Media'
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

// `root.height` is `PREVIEW_SIZES.default.media.height`: StyleX only takes literals here
const styles = stylex.create({
  root: {
    height: 33,
    boxSizing: 'content-box',
  },
  titleSkeleton: {
    maxWidth: 160,
    width: '80%',
  },
  subtitleSkeleton: {
    maxWidth: 120,
    width: '60%',
  },
})

function TitleSkeleton(props: {delay: number}) {
  return (
    <TextSkeleton animated delay={props.delay} radius={1} size={1} xstyle={styles.titleSkeleton} />
  )
}

function SubtitleSkeleton(props: {delay: number}) {
  return (
    <TextSkeleton
      animated
      delay={props.delay}
      radius={1}
      size={1}
      xstyle={styles.subtitleSkeleton}
    />
  )
}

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
    <Box className={classNames?.status} data-testid="default-preview__status">
      {renderPreviewNode(status, 'default')}
    </Box>
  )

  if (isPlaceholder) {
    // `subtitle` is `undefined` while the value is still loading (both rows), `null` when the
    // resolved value has none (a lazy preview component loading in front of it), so the
    // placeholder has the rows the preview will have.
    const showSubtitleSkeleton = subtitle === undefined || Boolean(subtitle)

    return (
      <Flex
        xstyle={styles.root}
        alignItems="center"
        className={classNames?.placeholder}
        data-testid="default-preview"
        padding={2}
        paddingLeft={media ? 2 : 3}
      >
        <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2}>
          {media && (
            <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
              <Skeleton
                animated
                delay={SKELETON_DELAY}
                radius={1}
                style={PREVIEW_SIZES.default.media}
              />
            </Box>
          )}

          <Flex
            data-testid="default-preview__heading"
            flexBasis="0%"
            flexGrow={1}
            gap={2}
            flexDirection="column"
          >
            <TitleSkeleton delay={SKELETON_DELAY} />
            {showSubtitleSkeleton && <SubtitleSkeleton delay={SKELETON_DELAY} />}
          </Flex>

          <Box flexBasis="auto" flexGrow={0} flexShrink={0} padding={1}>
            {statusNode}
          </Box>
        </Flex>
      </Flex>
    )
  }

  return (
    <Flex
      xstyle={styles.root}
      alignItems="center"
      className={rootClassName}
      data-testid="default-preview"
      padding={2}
      paddingLeft={media ? 2 : 3}
    >
      <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2}>
        {media && (
          <Box flexBasis="auto" flexGrow={0} flexShrink={0}>
            <Media
              dimensions={DEFAULT_MEDIA_DIMENSIONS}
              layout="default"
              media={media as any}
              styles={classNames}
            />
          </Box>
        )}

        <Flex
          className={classNames?.heading}
          data-testid="default-preview__header"
          flexBasis="0%"
          flexGrow={1}
          gap={2}
          flexDirection="column"
        >
          {isUploading && <LinearProgress value={progress} />}
          {!isUploading && (
            <>
              <Text
                className={classNames?.title}
                size={1}
                style={{color: 'inherit'}}
                truncate={1}
                weight="medium"
                as="div"
                trim={true}
              >
                {title && renderPreviewNode(title, 'default')}
                {!title && (
                  <span style={{color: 'var(--card-muted-fg-color)'}}>
                    {t('preview.default.title-fallback')}
                  </span>
                )}
              </Text>

              {subtitle && (
                <Text
                  muted
                  size={1}
                  truncate={1}
                  className={classNames?.subtitle}
                  as="div"
                  trim={true}
                  style={{color: 'var(--card-muted-fg-color)'}}
                >
                  {renderPreviewNode(subtitle, 'default')}
                </Text>
              )}
            </>
          )}
        </Flex>

        <Box flexBasis="auto" flexGrow={0} flexShrink={0} padding={1}>
          {statusNode}
        </Box>

        {children && <div className={classNames?.children}>{children}</div>}
      </Flex>
    </Flex>
  )
}
