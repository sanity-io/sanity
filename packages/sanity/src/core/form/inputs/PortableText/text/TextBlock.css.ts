import {css} from '#styled-system/css'

/*
 * The list marker of a text block: the counter name and the marker of a level are literals (Panda
 * resolves every `css()` call statically), so each of the ten list levels has a rule of its own.
 * The marker formats and the bullets cycle through three.
 */
const textRootBase = css.raw({
  '--marker-bg-color': 'transparent',

  'mixBlendMode': 'multiply',
  'position': 'relative',

  '_dark': {
    mixBlendMode: 'screen',
  },

  '& > [data-ui="TextBlock_inner"]': {
    position: 'relative',
    flex: 1,
  },

  '& > div::before': {
    content: '""',
    position: 'absolute',
    top: '{spacing.-1}',
    bottom: '{spacing.-1}',
    left: '{spacing.-1}',
    right: '{spacing.-1}',
    borderRadius: '{radii.2}',
    backgroundColor: 'var(--marker-bg-color)',
    // This is to make sure the marker is always behind the text
    zIndex: -1,
    pointerEvents: 'none',
  },

  '&[data-markers]:not([data-warning]):not([data-error])': {
    '--marker-bg-color': 'light-dark({colors.palette.purple.50}, {colors.palette.purple.950})',
  },

  '&[data-warning]:not([data-error])': {
    '--card-border-color': '{colors.ghost.caution.enabled.border}',
    '--marker-bg-color': '{colors.ghost.caution.hovered.bg}',
  },

  '&[data-error]': {
    '--card-border-color': '{colors.ghost.critical.enabled.border}',
    '--marker-bg-color': '{colors.ghost.critical.hovered.bg}',
  },

  '& [data-list-prefix]': {
    position: 'absolute',
    marginLeft: '-4.5rem',
    width: '3.75rem',
    textAlign: 'right',
    boxSizing: 'border-box',
  },

  '&[data-list-item="number"] [data-list-prefix]': {
    fontVariantNumeric: 'tabular-nums',
  },

  '&[data-list-item="bullet"] [data-list-prefix] > span': {
    position: 'relative',
    top: '-0.1875em',
  },

  '& [data-text]': {
    'overflowWrap': 'anywhere',
    'textTransform': 'none',
    'whiteSpace': 'pre-wrap',
    'fontFamily': '{fonts.sans}',
    'flex': 1,

    '& *::selection': {
      backgroundColor: 'color-mix(in srgb, var(--card-focus-ring-color) 30%, transparent)',
    },
  },
})

/** The text of a text block; the level picks the counter and the marker of a list item */
export const textRoot = [
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-1) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'●'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-2, lower-alpha) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'○'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-3, lower-roman) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'■'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-4) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'●'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-5, lower-alpha) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'○'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-6, lower-roman) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'■'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-7) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'●'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-8, lower-alpha) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'○'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-9, lower-roman) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'■'`,
      fontSize: '0.46666em',
    },
  }),
  css(textRootBase, {
    '&[data-list-item="number"] [data-list-prefix] > span::before': {
      content: `counter(list-level-10) '.'`,
    },
    '&[data-list-item="bullet"] [data-list-prefix] > span::before': {
      content: `'●'`,
      fontSize: '0.46666em',
    },
  }),
]

export const listPrefixWrapper = css({
  userSelect: 'none',
  whiteSpace: 'nowrap',
})

export const textBlockWrapper = css({
  position: 'relative',
})

export const blockActionsOuter = css({
  lineHeight: 0,
  width: '25px',
  position: 'relative',
})

/**
 * Centres the block actions button on the first line of the text: the button is the cap height of
 * text size 1 plus space 2 on each side, the line is the cap height of text size 2, and the
 * difference is split above and below.
 */
export const blockActionsInner = css({
  userSelect: 'none',
  position: 'absolute',
  right: 0,
  top: 'calc((({lineHeights.text.1} - {sizes.font.text.1.ascender} - {sizes.font.text.1.descender} + {spacing.2} * 2) - ({lineHeights.text.2} - {sizes.font.text.2.ascender} - {sizes.font.text.2.descender})) / -2)',
})

export const tooltipBox = css({
  maxWidth: '250px',
})

export const textFlex = css({
  position: 'relative',
  paddingLeft: 'calc(var(--text-flex-level, 0) * 32px)',
})

export const changeIndicatorWrapper = css({
  position: 'absolute',
  width: '{spacing.2}',
  right: 0,
  top: 0,
  bottom: 0,
  paddingLeft: '{spacing.1}',
  paddingRight: '{spacing.2}',
  userSelect: 'none',
})

export const changeIndicatorWrapperHidden = css({
  display: 'none',
})

export const changeIndicatorWrapperDebug = css({
  border: '1px solid red',
})
