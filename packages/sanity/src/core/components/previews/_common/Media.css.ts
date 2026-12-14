import {css} from '#styled-system/css'

/** Set inline by `Media` */
export const widthVar = '--preview-media-width'
export const heightVar = '--preview-media-height'
export const minWidthVar = '--preview-media-min-width'
export const iconSizeVar = '--preview-media-icon-size'

export const mediaWrapper = css({
  'position': 'relative',
  'width': 'var(--preview-media-width)',
  'height': 'var(--preview-media-height)',
  'minWidth': 'var(--preview-media-min-width, auto)',
  'display': 'flex',
  'overflow': 'clip',
  'alignItems': 'center',
  'justifyContent': 'center',

  '& img': {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
    objectFit: 'contain',
    borderRadius: 'inherit',
  },

  '& svg': {
    // Shared styles for SVG icons
    'color': 'var(--card-icon-color)',
    'display': 'block',
    'flex': '1',

    // Specific styles for non Sanity icons
    '&:not([data-sanity-icon])': {
      height: '1em',
      width: '1em',
      maxWidth: '1em',
      maxHeight: '1em',
    },

    // Specific styles for Sanity icons
    '&[data-sanity-icon]': {
      display: 'block',
      fontSize: 'calc(var(--preview-media-icon-size) / 16 * 1em)',
    },
  },

  '& > span[data-border]': {
    display: 'block',
    position: 'absolute',
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    boxShadow: 'inset 0 0 0 1px var(--card-fg-color)',
    opacity: 0.1,
    borderRadius: 'inherit',
    pointerEvents: 'none',
  },
})

export const mediaRadius = [
  css({borderRadius: '{radii.0}'}),
  css({borderRadius: '{radii.1}'}),
  css({borderRadius: '{radii.2}'}),
  css({borderRadius: '{radii.3}'}),
  css({borderRadius: '{radii.4}'}),
  css({borderRadius: '{radii.5}'}),
  css({borderRadius: '{radii.6}'}),
] as const
