import {primitives} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {type ComponentType, isValidElement, type ReactNode} from 'react'
import {isValidElementType} from 'react-is'

import {sx, type StyleXArg, Text} from '../../../../kit'
import {PREVIEW_SIZES} from '../constants'
import {type PreviewLayoutKey, type PreviewMediaDimensions, type PreviewProps} from '../types'

// The `img` and `svg` the media renders are the caller's elements, so their styles ride on the
// wrapper's own properties as descendant conditions. A property that appears in more than one
// condition lists the wrapper's value as its `default`, because a later style replaces the whole
// property.
const styles = stylex.create({
  wrapper: {
    position: {'default': 'relative', ':is(*) img': 'absolute'},
    display: {'default': 'flex', ':is(*) svg': 'block'},
    overflow: stylex.firstThatWorks('clip', 'hidden'),
    alignItems: 'center',
    justifyContent: 'center',
    left: {'default': null, ':is(*) img': 0},
    top: {'default': null, ':is(*) img': 0},
    objectFit: {'default': null, ':is(*) img': 'contain'},
    color: {'default': null, ':is(*) svg': 'var(--card-icon-color)'},
    flex: {'default': null, ':is(*) svg': 1},
  },
  radius0: {
    borderRadius: {'default': primitives['--sanity-radius-0'], ':is(*) img': 'inherit'},
  },
  radius1: {
    borderRadius: {'default': primitives['--sanity-radius-1'], ':is(*) img': 'inherit'},
  },
  radius2: {
    borderRadius: {'default': primitives['--sanity-radius-2'], ':is(*) img': 'inherit'},
  },
  radius3: {
    borderRadius: {'default': primitives['--sanity-radius-3'], ':is(*) img': 'inherit'},
  },
  responsive: {
    width: {
      'default': '100%',
      ':is(*) img': '100%',
      ':is(*) svg:not([data-sanity-icon])': '1em',
    },
    height: {
      'default': '100%',
      ':is(*) img': '100%',
      ':is(*) svg:not([data-sanity-icon])': '1em',
    },
    minWidth: null,
  },
  fixed: (size: number) => ({
    width: {
      'default': size,
      ':is(*) img': '100%',
      ':is(*) svg:not([data-sanity-icon])': '1em',
    },
    height: {
      'default': size,
      ':is(*) img': '100%',
      ':is(*) svg:not([data-sanity-icon])': '1em',
    },
    minWidth: size,
  }),
  svgMax: {
    maxWidth: {'default': null, ':is(*) svg:not([data-sanity-icon])': '1em'},
    maxHeight: {'default': null, ':is(*) svg:not([data-sanity-icon])': '1em'},
  },
  // The icon sizes of `PREVIEW_SIZES`. They are static styles because a dynamic style's custom
  // property doesn't inherit, so it never reaches the `svg` below the wrapper.
  icon15: {fontSize: {'default': null, ':is(*) svg[data-sanity-icon]': 'calc(15 / 16 * 1em)'}},
  icon21: {fontSize: {'default': null, ':is(*) svg[data-sanity-icon]': 'calc(21 / 16 * 1em)'}},
  icon25: {fontSize: {'default': null, ':is(*) svg[data-sanity-icon]': 'calc(25 / 16 * 1em)'}},
  border: {
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    display: 'block',
    boxShadow: 'inset 0 0 0 1px var(--card-fg-color)',
    opacity: 0.1,
    borderRadius: 'inherit',
    pointerEvents: 'none',
  },
})

const ICON_STYLES: Record<number, StyleXArg> = {
  15: styles.icon15,
  21: styles.icon21,
  25: styles.icon25,
}

const RADIUS_STYLES = [styles.radius0, styles.radius1, styles.radius2, styles.radius3]

export interface MediaProps {
  border?: boolean
  dimensions: PreviewMediaDimensions
  layout: PreviewLayoutKey
  media: PreviewProps['media']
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
  // The wrapper has always been as high as it is wide
  const size = dimensions.width || 0

  return (
    <span
      {...sx(
        [
          styles.wrapper,
          RADIUS_STYLES[Math.min(Math.max(radius, 0), RADIUS_STYLES.length - 1)],
          responsive ? styles.responsive : styles.fixed(size),
          styles.svgMax,
          ICON_STYLES[PREVIEW_SIZES[layout].icon],
        ],
        classNames?.media,
      )}
      data-testid="Media"
    >
      {renderMedia({dimensions, layout, media})}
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
      <Text as="span" className={classNames?.mediaString} size={1} trim={true}>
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
