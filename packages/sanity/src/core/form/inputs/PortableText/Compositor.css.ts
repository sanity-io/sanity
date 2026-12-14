import {css} from '#styled-system/css'

/** This element only wraps the input when in "fullscreen" mode */
export const expandedLayer = css({
  '&&': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  '& > div': {
    height: '100%',
  },
})

/*
 * The border and the focus ring of the editor, drawn by an overlay over the editor so that the
 * focus state of the whole input selects them. Heavily based on the text input of the kit.
 */
export const root = css({
  '--input-box-shadow':
    'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',

  'position': 'relative',

  '& [data-wrapper]': {
    overflow: 'clip',
    position: 'relative',
    zIndex: 1,
    padding: '{sizes.size.border-width}',
  },

  '& [data-border]': {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    boxShadow: 'var(--input-box-shadow)',
    zIndex: 2,
    borderRadius: '{radii.2}',
    pointerEvents: 'none',
  },

  '&:not([data-read-only])[data-focused] [data-border]': {
    '--input-box-shadow':
      'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}, 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
  },
})

export const stringDiffContainerRoot = css({
  height: '100%',
})
