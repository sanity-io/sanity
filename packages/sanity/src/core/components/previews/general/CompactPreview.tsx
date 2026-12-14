import {Text, Flex, Box} from '@sanity/ui'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {rem} from '../../../../ui-components/hooks/units'
import {Skeleton} from '../../../../ui-components/skeleton/Skeleton'
import {TextSkeleton} from '../../../../ui-components/skeleton/TextSkeleton'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Media} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {renderPreviewNode} from '../helpers'
import {type PreviewMediaDimensions, type PreviewProps} from '../types'
import {compactRoot} from './CompactPreview.css'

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

/**
 * @hidden
 * @beta
 */
export function CompactPreview(props: CompactPreviewProps) {
  const {children, isPlaceholder, media, status, title} = props

  const {t} = useTranslation()

  const statusNode = status && (
    <Box data-testid="compact-preview__status" paddingLeft={4} paddingRight={1}>
      {renderPreviewNode(status, 'compact')}
    </Box>
  )

  if (isPlaceholder) {
    return (
      <Flex
        alignItems="center"
        className={compactRoot}
        data-testid="default-preview"
        paddingLeft={media ? 1 : 2}
        paddingRight={2}
        paddingY={1}
      >
        <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2}>
          {media && (
            <Skeleton
              animated
              height={rem(PREVIEW_SIZES.compact.media.height)}
              radius={2}
              width={rem(PREVIEW_SIZES.compact.media.width)}
            />
          )}

          <Flex
            data-testid="compact-preview__heading"
            flexBasis="0%"
            flexGrow={1}
            gap={2}
            flexDirection="column"
          >
            <TextSkeleton animated maxWidth={rem(160)} radius={1} size={1} width="80%" />
          </Flex>

          {statusNode}
        </Flex>
      </Flex>
    )
  }

  return (
    <Flex
      alignItems="center"
      className={compactRoot}
      data-testid="compact-preview"
      paddingLeft={media ? 1 : 2}
      paddingRight={2}
      paddingY={1}
    >
      <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2}>
        {media && (
          <Media
            border={false}
            dimensions={DEFAULT_MEDIA_DIMENSIONS}
            layout="compact"
            media={media as any}
          />
        )}
        <Flex
          data-testid="compact-preview__header"
          flexBasis="0%"
          flexGrow={1}
          gap={2}
          flexDirection="column"
        >
          <Text
            size={1}
            style={{color: 'inherit'}}
            truncate={1}
            weight="medium"
            as="div"
            trim={true}
          >
            {title && renderPreviewNode(title, 'compact')}
            {!title && (
              <span style={{color: 'var(--card-muted-fg-color)'}}>
                {t('preview.default.title-fallback')}
              </span>
            )}
          </Text>
        </Flex>

        {statusNode}
      </Flex>

      {children && <Box marginLeft={1}>{children}</Box>}
    </Flex>
  )
}
