import {Text, Flex, Box} from '@sanity/ui'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {rem} from '../../../../ui-components/hooks/units'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'
import {descriptionText, statusBox} from './DetailPreview.css'
import {
  DescriptionSkeleton,
  MediaSkeleton,
  SubtitleSkeleton,
  TitleSkeleton,
} from './DetailPreviewSkeletons'

/**
 * @hidden
 * @beta
 */
export type DetailPreviewProps = PreviewProps<'detail'>

const ROOT_HEIGHT = rem(PREVIEW_SIZES.detail.media.height)

const DEFAULT_MEDIA_DIMENSIONS: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.detail.media,
  fit: 'crop',
  aspect: 1,
  dpr: getDevicePixelRatio(),
}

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
    <Box className={statusBox} marginLeft={3} paddingRight={1}>
      {renderPreviewNode(status, 'detail')}
    </Box>
  )

  if (isPlaceholder) {
    // `subtitle` is `undefined` while the value is still loading (both rows), `null` when the
    // resolved value has none (a lazy preview component loading in front of it), so the
    // placeholder has the rows the preview will have.
    const showSubtitleSkeleton = subtitle === undefined || Boolean(subtitle)

    return (
      <Flex
        alignItems="center"
        data-testid="detail-preview"
        height={ROOT_HEIGHT}
        paddingLeft={media ? 2 : 3}
        paddingRight={2}
        paddingY={2}
      >
        <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={3}>
          {media && <MediaSkeleton data-testid="detail-preview__media" />}

          <Flex
            alignItems="center"
            data-testid="detail-preview__header"
            flexBasis="0%"
            flexGrow={1}
          >
            <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
              <TitleSkeleton />
              {showSubtitleSkeleton && <SubtitleSkeleton />}
              {description && (
                <Box marginTop={1}>
                  <DescriptionSkeleton />
                </Box>
              )}
            </Flex>
          </Flex>

          {statusNode}
        </Flex>
      </Flex>
    )
  }

  return (
    <Flex
      alignItems="center"
      data-testid="detail-preview"
      height={ROOT_HEIGHT}
      paddingLeft={media ? 2 : 3}
      paddingRight={2}
      paddingY={2}
    >
      <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={3}>
        {media && <Media dimensions={mediaDimensions} layout="detail" media={media as any} />}

        <Flex alignItems="center" data-testid="detail-preview__header" flexBasis="0%" flexGrow={1}>
          <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
            <Text
              truncate={1}
              size={1}
              style={{color: 'inherit'}}
              weight="medium"
              as="div"
              trim={true}
            >
              {title && renderPreviewNode(title, 'detail')}
              {!title && <>{t('preview.default.title-fallback')}</>}
            </Text>

            {subtitle && (
              <Text
                muted
                size={1}
                truncate={1}
                as="div"
                trim={true}
                style={{color: 'var(--card-muted-fg-color)'}}
              >
                {renderPreviewNode(subtitle, 'detail')}
              </Text>
            )}

            {description && (
              <Box marginTop={1}>
                <Text as="div" className={descriptionText} muted size={1} trim={true} truncate={2}>
                  {renderPreviewNode(description, 'detail')}
                </Text>
              </Box>
            )}
          </Flex>

          {statusNode}
        </Flex>

        {children}
      </Flex>
    </Flex>
  )
}
