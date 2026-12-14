import {Text} from '@astryxdesign/core/Text'
import * as stylex from '@stylexjs/stylex'
import {clsx} from 'clsx'
import {type ComponentType, type CSSProperties, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'

import {PREVIEW_SIZES} from '../constants'
import {type PreviewLayoutKey, type PreviewMediaDimensions, type PreviewProps} from '../types'

const styles = stylex.create({
  root: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    overflow: 'clip',
    position: 'relative',
  },
  responsive: {
    height: '100%',
    width: '100%',
  },
  fixed: (width: string, height: string) => ({
    height,
    minWidth: width,
    width,
  }),
  border: {
    borderRadius: 'inherit',
    boxShadow: 'inset 0 0 0 1px var(--card-fg-color)',
    display: 'block',
    inset: 0,
    opacity: 0.1,
    pointerEvents: 'none',
    position: 'absolute',
  },
  text: {
    color: 'var(--card-fg-color)',
  },
})

// What a preview's media is rendered from is open: Studio's own default preview draws an `<img>`,
// schema types supply icon components and custom previews supply any element. StyleX styles the
// element it is put on, so the rules for these descendants of the media box live in one
// stylesheet that React hoists into the head once, however many boxes are on the page.
const MEDIA_CSS = `
[data-media-box] img {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
  border-radius: inherit;
}
[data-media-box] svg {
  color: var(--card-icon-color);
  display: block;
  flex: 1;
}
[data-media-box] svg:not([data-sanity-icon]) {
  height: 1em;
  width: 1em;
  max-width: 1em;
  max-height: 1em;
}
[data-media-box] svg[data-sanity-icon] {
  font-size: calc(var(--media-icon-size) / 16 * 1em);
}
`

const toRem = (px: number) => `${px / 16}rem`

export interface MediaProps {
  border?: boolean
  dimensions: PreviewMediaDimensions
  layout: PreviewLayoutKey
  media: PreviewProps['media']
  /** A theme radius index. */
  radius?: number
  responsive?: boolean
  styles?: {
    media?: string
    mediaString?: string
  }
}

export function Media(props: MediaProps) {
  const {
    border = true,
    dimensions,
    layout,
    media,
    radius = 1,
    responsive = false,
    styles: classNames,
  } = props
  const width = dimensions.width || 0
  // The box is square: it takes its height from the width, as it always did
  const height = dimensions.width || 0

  const sx = stylex.props(
    styles.root,
    responsive ? styles.responsive : styles.fixed(toRem(width), toRem(height)),
  )

  return (
    <span
      className={clsx(sx.className, classNames?.media)}
      data-media-box=""
      data-testid="Media"
      style={
        {
          ...sx.style,
          '--media-icon-size': PREVIEW_SIZES[layout].icon,
          'borderRadius': `var(--sanity-radius-${radius})`,
        } as CSSProperties
      }
    >
      <style href="sanity-preview-media" precedence="default">
        {MEDIA_CSS}
      </style>
      {renderMedia({dimensions, layout, media, styles: classNames})}
      {border && <span {...stylex.props(styles.border)} data-border />}
    </span>
  )
}

function renderMedia(props: {
  dimensions: PreviewMediaDimensions
  layout: PreviewLayoutKey
  media: PreviewProps['media']
  styles?: {
    media?: string
    mediaString?: string
  }
}): ReactNode {
  const {dimensions, layout, media, styles: classNames} = props

  if (typeof media === 'string') {
    return (
      <Text
        as="span"
        className={classNames?.mediaString}
        color="inherit"
        hasCapsize
        type="supporting"
        xstyle={styles.text}
      >
        {media}
      </Text>
    )
  }

  if (isValidElementType(media)) {
    const MediaComponent = media as ComponentType<{
      dimensions: PreviewMediaDimensions
      layout: PreviewLayoutKey
    }>
    return <MediaComponent dimensions={dimensions} layout={layout} />
  }

  if (isValidElement(media)) {
    return media
  }

  return null
}
