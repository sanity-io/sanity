import * as stylex from '@stylexjs/stylex'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Box, Flex, Skeleton, Text, TextSkeleton} from '../../../../kit'
import {useTranslation} from '../../../i18n/hooks/useTranslation'
import {Media} from '../_common/Media'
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

// `root.height` is `PREVIEW_SIZES.compact.media.height`: StyleX only takes literals here
const styles = stylex.create({
  root: {
    height: 25,
    boxSizing: 'content-box',
  },
  titleSkeleton: {
    maxWidth: 160,
    width: '80%',
  },
})

function TitleSkeleton() {
  return <TextSkeleton animated radius={1} size={1} xstyle={styles.titleSkeleton} />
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
        xstyle={styles.root}
        alignItems="center"
        data-testid="default-preview"
        paddingLeft={media ? 1 : 2}
        paddingRight={2}
        paddingY={1}
      >
        <Flex alignItems="center" flexBasis="0%" flexGrow={1} gap={2}>
          {media && <Skeleton animated radius={2} style={PREVIEW_SIZES.compact.media} />}

          <Flex
            data-testid="compact-preview__heading"
            flexBasis="0%"
            flexGrow={1}
            gap={2}
            flexDirection="column"
          >
            <TitleSkeleton />
          </Flex>

          {statusNode}
        </Flex>
      </Flex>
    )
  }

  return (
    <Flex
      xstyle={styles.root}
      alignItems="center"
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
