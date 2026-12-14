import {css} from '#styled-system/css'

/**
 * The frame of the input: the border is drawn over the editor (`[data-border]`), and the focus
 * ring replaces it while the editor is focused and not read-only.
 */
export const root = css({
  '--input-box-shadow': 'inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',

  'position': 'relative',

  '& [data-wrapper]': {
    overflow: 'clip',
    position: 'relative',
    zIndex: 1,
    padding: '1px',
  },

  '& [data-border]': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    boxShadow: 'var(--input-box-shadow)',
    zIndex: 2,
    borderRadius: 'var(--sui-radius-2)',
    pointerEvents: 'none',
  },

  // The theme's focus ring outside the border, as ui5's own text inputs draw it
  '&:not([data-read-only])[data-focused] [data-border]': {
    '--input-box-shadow':
      'inset 0 0 0 1px var(--card-focus-ring-color), inset 0 0 0 1px var(--sanity-color-input-default-enabled-border)',
    'outline': 'var(--sui-focus-outline)',
    'outlineOffset': 'var(--sui-focus-offset)',
  },
})

/**
 * This element only wraps the input when in "fullscreen" mode. The `Layer` positions it
 * (`absolute`) inline.
 */
export const expandedLayer = css({
  'top': 0,
  'left': 0,
  'right': 0,
  'bottom': 0,

  '& > div': {
    height: '100%',
  },
})

export const stringDiffContainer = css({
  height: '100%',
})
