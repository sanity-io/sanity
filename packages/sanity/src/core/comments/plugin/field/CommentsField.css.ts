import {css} from '#styled-system/css'

// `COMMENTS_HIGHLIGHT_HUE_KEY` is 'yellow'
export const highlightDiv = css({
  mixBlendMode: 'multiply',
  borderRadius: '{radii.3}',
  top: 'calc({spacing.2} * -1)',
  left: 'calc({spacing.2} * -1)',
  bottom: 'calc({spacing.2} * -1)',
  right: 'calc({spacing.2} * -1)',
  pointerEvents: 'none',
  position: 'absolute',
  zIndex: 1,
  width: 'calc(100% + {spacing.2} * 2)',
  height: 'calc(100% + {spacing.2} * 2)',
  backgroundColor: '{colors.palette.yellow.50}',

  _dark: {
    mixBlendMode: 'screen',
    backgroundColor: '{colors.palette.yellow.900}',
  },
})

// `VStack` sets its own display
export const fieldStack = css({
  'position': 'relative',

  // Hide when the field component renders nothing (e.g. a custom
  // field component that returns null) to avoid an empty wrapper
  // taking up space in the form.
  '&&:empty:not([hidden])': {
    display: 'none',
  },
})
