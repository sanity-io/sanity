import {Text, Flex, Box} from '@sanity/ui'
import {type ElementType, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {rem} from '../../../../ui-components/hooks/units'
import {TextSkeleton} from '../../../../ui-components/skeleton/TextSkeleton'
import {Media, type MediaProps} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {type PreviewMediaDimensions} from '../types'
import {templateRoot} from './TemplatePreview.css'

/**
 * @hidden
 * @beta */
export interface TemplatePreviewProps {
  description?: ReactNode
  isPlaceholder?: boolean
  media?: MediaProps['media']
  mediaDimensions?: PreviewMediaDimensions
  subtitle?: ElementType<{layout: 'default'}> | ReactNode
  title?: ElementType<{layout: 'default'}> | ReactNode
}

const DEFAULT_MEDIA_DIMENSION: PreviewMediaDimensions = {
  ...PREVIEW_SIZES.default.media,
  aspect: 1,
  fit: 'crop',
  dpr: getDevicePixelRatio(),
}

const HEADER_HEIGHT = rem(PREVIEW_SIZES.default.media.height)

/**
 * @hidden
 * @beta
 */
export function TemplatePreview(props: TemplatePreviewProps) {
  const {
    description,
    isPlaceholder,
    media,
    mediaDimensions = DEFAULT_MEDIA_DIMENSION,
    subtitle: Subtitle,
    title: Title = 'Untitled',
  } = props

  if (isPlaceholder) {
    return (
      <Box className={templateRoot}>
        <Flex alignItems="center" height={HEADER_HEIGHT}>
          <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
            <TextSkeleton animated maxWidth={rem(160)} radius={1} width="80%" />
            <TextSkeleton animated maxWidth={rem(120)} radius={1} size={1} width="60%" />
          </Flex>
        </Flex>
      </Box>
    )
  }

  return (
    <Box className={templateRoot}>
      <Flex alignItems="center" height={HEADER_HEIGHT}>
        <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
          {isValidElementType(Title) && (
            <Text truncate={1} as="div" trim={true}>
              <Title layout="default" />
            </Text>
          )}
          {isValidElement(Title) && (
            <Text truncate={1} as="div" trim={true}>
              {Title}
            </Text>
          )}

          {isValidElementType(Subtitle) && (
            <Text muted size={1} truncate={1} as="div" trim={true}>
              <Subtitle layout="default" />
            </Text>
          )}
          {isValidElement(Subtitle) && (
            <Text muted size={1} truncate={1} as="div" trim={true}>
              {Subtitle}
            </Text>
          )}
        </Flex>

        {media && (
          <Flex alignItems="flex-start" paddingLeft={2}>
            <Media dimensions={mediaDimensions} layout="default" media={media} />
          </Flex>
        )}
      </Flex>

      {description && (
        <Box marginTop={3}>
          <Text muted size={1} style={{whiteSpace: 'break-spaces'}} as="div" trim={true}>
            {description}
          </Text>
        </Box>
      )}
    </Box>
  )
}
