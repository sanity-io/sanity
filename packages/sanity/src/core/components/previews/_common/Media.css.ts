import {css} from '#styled-system/css'

/**
 * The frame of a preview's media. `Media` sets `--media-width`, `--media-height`,
 * `--media-radius` and `--media-icon-size` (a unitless pixel size) from the layout.
 */
export const mediaWrapper = css({
  'position': 'relative',
  'width': 'var(--media-width)',
  'height': 'var(--media-height)',
  'minWidth': 'var(--media-min-width, auto)',
  'borderRadius': 'var(--media-radius)',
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
    'color': 'var(--card-icon-color)',
    'display': 'block',
    'flex': 1,

    '&:not([data-sanity-icon])': {
      height: '1em',
      width: '1em',
      maxWidth: '1em',
      maxHeight: '1em',
    },

    '&[data-sanity-icon]': {
      display: 'block',
      fontSize: 'calc(var(--media-icon-size) / 16 * 1em)',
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
