import {HStack} from '@astryxdesign/core/HStack'
import {Text} from '@astryxdesign/core/Text'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ElementType, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'
import {getDevicePixelRatio} from 'use-device-pixel-ratio'

import {Media, type MediaProps} from '../_common/Media'
import {TextLineSkeleton} from '../_common/TextLineSkeleton'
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

const styles = stylex.create({
  root: {
    height: '100%',
  },
  // `PREVIEW_SIZES.default.media.height` (33px) in rem: StyleX needs a value it can read at build time
  header: {
    height: '2.0625rem',
  },
  body: {
    flexBasis: '0%',
    flexGrow: 1,
    minWidth: 0,
  },
  description: {
    marginTop: primitives['--sanity-space-3'],
    whiteSpace: 'break-spaces',
  },
  muted: {
    color: 'var(--card-muted-fg-color)',
  },
})

// The title and subtitle are content supplied by the template, so these rules target the links
// and icons inside it. React hoists the stylesheet into the head once.
const TEMPLATE_PREVIEW_CSS = `
[data-template-preview] a {
  color: currentColor;
  text-decoration: none;
}
[data-template-preview] svg[data-sanity-icon] {
  margin: 0;
}
`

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
      <div data-template-preview="" {...stylex.props(styles.root)}>
        <style href="sanity-template-preview" precedence="default">
          {TEMPLATE_PREVIEW_CSS}
        </style>
        <HStack align="center" xstyle={styles.header}>
          <VStack gap={2} xstyle={styles.body}>
            <TextLineSkeleton maxWidth={160} width="80%" />
            <TextLineSkeleton maxWidth={120} width="60%" />
          </VStack>
        </HStack>
      </div>
    )
  }

  return (
    <div data-template-preview="" {...stylex.props(styles.root)}>
      <style href="sanity-template-preview" precedence="default">
        {TEMPLATE_PREVIEW_CSS}
      </style>
      <HStack align="center" xstyle={styles.header}>
        <VStack gap={2} xstyle={styles.body}>
          {isValidElementType(Title) && (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="body"
            >
              <Title layout="default" />
            </Text>
          )}
          {isValidElement(Title) && (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="body"
            >
              {Title}
            </Text>
          )}

          {isValidElementType(Subtitle) && (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="supporting"
              xstyle={styles.muted}
            >
              <Subtitle layout="default" />
            </Text>
          )}
          {isValidElement(Subtitle) && (
            <Text
              as="div"
              color="inherit"
              hasCapsize
              hasTruncateTooltip={false}
              maxLines={1}
              type="supporting"
              xstyle={styles.muted}
            >
              {Subtitle}
            </Text>
          )}
        </VStack>

        {media && (
          <HStack align="start" paddingInlineStart={2}>
            <Media dimensions={mediaDimensions} layout="default" media={media} />
          </HStack>
        )}
      </HStack>

      {description && (
        <div {...stylex.props(styles.description)}>
          <Text as="div" color="inherit" hasCapsize type="supporting" xstyle={styles.muted}>
            {description}
          </Text>
        </div>
      )}
    </div>
  )
}
