import * as stylex from '@stylexjs/stylex'
import {type ElementType, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Box, Flex, Text, TextSkeleton} from '../../../../kit'
import {Media, type MediaProps} from '../_common/Media'
import {PREVIEW_SIZES} from '../constants'
import {type PreviewMediaDimensions} from '../types'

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

// `header.height` is `PREVIEW_SIZES.default.media.height`: StyleX only takes literals here.
// The links and icons inside a template are the caller's, so their rules ride on the root's own
// properties as descendant conditions.
const styles = stylex.create({
  root: {
    height: '100%',
    color: {'default': null, ':is(*) a': 'currentColor'},
    textDecoration: {'default': null, ':is(*) a': 'none'},
    margin: {'default': null, ':is(*) svg[data-sanity-icon]': 0},
  },
  header: {height: 33},
  title: {maxWidth: 160, width: '80%'},
  subtitle: {maxWidth: 120, width: '60%'},
})

function TitleSkeleton() {
  return <TextSkeleton animated radius={1} xstyle={styles.title} />
}

function SubtitleSkeleton() {
  return <TextSkeleton animated radius={1} size={1} xstyle={styles.subtitle} />
}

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
      <Box xstyle={styles.root}>
        <Flex alignItems="center" xstyle={styles.header}>
          <Flex flexBasis="0%" flexGrow={1} gap={2} flexDirection="column">
            <TitleSkeleton />
            <SubtitleSkeleton />
          </Flex>
        </Flex>
      </Box>
    )
  }

  return (
    <Box xstyle={styles.root}>
      <Flex alignItems="center" xstyle={styles.header}>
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
