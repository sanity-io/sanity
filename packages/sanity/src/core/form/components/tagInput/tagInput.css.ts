import {css} from '#styled-system/css'

// The root is a kit `Card`: its own `color`, `background-color`, `box-shadow` and `border-radius`
// declarations are overridden, so the rules double the class.
export const root = css({
  '&&': {
    'position': 'relative',
    'borderRadius': '{radii.1}',
    'color': '{colors.input.default.enabled.fg}',
    'boxShadow': 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}',

    '& > .content': {
      position: 'relative',
      lineHeight: '0',
      margin: 'calc({spacing.1} * -1) 0 0 calc({spacing.1} * -1)',
    },

    '& > .content > div': {
      display: 'inline-block',
      verticalAlign: 'top',
      padding: '{spacing.1} 0 0 {spacing.1}',
    },

    // enabled
    '&:not([data-read-only])': {
      cursor: 'text',
    },

    // hovered
    '@media (hover: hover)': {
      '&:not([data-disabled]):not([data-read-only]):hover': {
        borderColor: '{colors.input.default.hovered.border}',
      },
    },

    // focused
    '&:not([data-disabled]):not([data-read-only])[data-focused]': {
      boxShadow:
        'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), inset 0 0 0 {sizes.size.border-width} {colors.input.default.enabled.border}, 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
    },
  },

  // disabled
  '*:disabled + &&': {
    color: '{colors.input.default.disabled.fg}',
    backgroundColor: '{colors.input.default.disabled.bg}',
    boxShadow: 'inset 0 0 0 {sizes.size.border-width} {colors.input.default.disabled.border}',
  },
})

export const input = css({
  'appearance': 'none',
  'background': 'none',
  'border': 0,
  'borderRadius': 0,
  'outline': 'none',
  'fontSize': '{fontSizes.text.2}',
  'lineHeight': '{lineHeights.text.2}',
  'fontFamily': '{fonts.sans}',
  'fontWeight': '{fontWeights.text.regular}',
  'margin': 0,
  'display': 'block',
  'minWidth': '1px',
  'maxWidth': '100%',
  'boxSizing': 'border-box',
  'paddingTop': 'calc({spacing.2} - {sizes.font.text.2.ascender})',
  'paddingRight': '{spacing.2}',
  'paddingBottom': 'calc({spacing.2} - {sizes.font.text.2.descender})',
  'paddingLeft': '{spacing.2}',

  // enabled
  '&:not(:invalid):not(:disabled)': {
    color: '{colors.input.default.enabled.fg}',
  },

  // disabled
  '&:not(:invalid):disabled': {
    color: '{colors.input.default.disabled.fg}',
  },
})

export const placeholder = css({
  'position': 'absolute',
  'top': 0,
  'left': 0,
  'right': 0,
  'pointerEvents': 'none',

  '& [data-ui="Text"]': {
    '--card-fg-color': '{colors.input.default.enabled.placeholder}',
  },
})

// This is needed to make textOverflow="ellipsis" work properly for the Text primitive
export const tagBox = css({
  maxWidth: '100%',
})
