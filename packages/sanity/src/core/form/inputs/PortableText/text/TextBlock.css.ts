import {css} from '#styled-system/css'

/**
 * The text of a block. The blend mode (`--pt-blend-mode`) is set by the compositor from the
 * colour scheme.
 */
export const textRoot = css({
  '--marker-bg-color': 'transparent',

  'mixBlendMode': '[var(--pt-blend-mode, multiply)]',
  'position': 'relative',

  '& > [data-ui="TextBlock_inner"]': {
    position: 'relative',
    flex: 1,
  },

  '& > div:before': {
    content: '""',
    position: 'absolute',
    top: 'calc(var(--sui-space-1) * -1)',
    bottom: 'calc(var(--sui-space-1) * -1)',
    left: 'calc(var(--sui-space-1) * -1)',
    right: 'calc(var(--sui-space-1) * -1)',
    borderRadius: 'var(--sui-radius-2)',
    backgroundColor: 'var(--marker-bg-color)',
    // This is to make sure the marker is always behind the text
    zIndex: -1,
    pointerEvents: 'none',
  },

  '&[data-markers]': {
    '--marker-bg-color':
      'light-dark(var(--sanity-palette-purple-50), var(--sanity-palette-purple-950))',
  },

  '&[data-warning]': {
    '--card-border-color': 'var(--sanity-color-ghost-caution-enabled-border)',
    '--marker-bg-color': 'var(--sanity-color-ghost-caution-hovered-bg)',
  },

  '&[data-error]': {
    '--card-border-color': 'var(--sanity-color-ghost-critical-enabled-border)',
    '--marker-bg-color': 'var(--sanity-color-ghost-critical-hovered-bg)',
  },

  '& [data-list-prefix]': {
    position: 'absolute',
    marginLeft: '-4.5rem',
    width: '3.75rem',
    textAlign: 'right',
    boxSizing: 'border-box',
  },

  "&[data-list-item='number'] [data-list-prefix]": {
    fontVariantNumeric: 'tabular-nums',
  },

  "&[data-list-item='bullet'] [data-list-prefix] > span": {
    'position': 'relative',
    'top': '-0.1875em',

    '&:before': {
      fontSize: '0.46666em',
    },
  },

  '& [data-text]': {
    'overflowWrap': 'anywhere',
    'textTransform': 'none',
    'whiteSpace': 'pre-wrap',
    'fontFamily': 'var(--sui-sans)',
    'flex': 1,

    '& *::selection': {
      backgroundColor: 'color-mix(in srgb, var(--sanity-color-focus-ring) 30%, transparent)',
    },
  },
})

/** Numbering and bullet of a list item at level 1. */
export const textRootLevel1 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-1) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'●'",
  },
})

/** Numbering and bullet of a list item at level 2. */
export const textRootLevel2 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-2, lower-alpha) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'○'",
  },
})

/** Numbering and bullet of a list item at level 3. */
export const textRootLevel3 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-3, lower-roman) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'■'",
  },
})

/** Numbering and bullet of a list item at level 4. */
export const textRootLevel4 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-4) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'●'",
  },
})

/** Numbering and bullet of a list item at level 5. */
export const textRootLevel5 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-5, lower-alpha) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'○'",
  },
})

/** Numbering and bullet of a list item at level 6. */
export const textRootLevel6 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-6, lower-roman) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'■'",
  },
})

/** Numbering and bullet of a list item at level 7. */
export const textRootLevel7 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-7) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'●'",
  },
})

/** Numbering and bullet of a list item at level 8. */
export const textRootLevel8 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-8, lower-alpha) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'○'",
  },
})

/** Numbering and bullet of a list item at level 9. */
export const textRootLevel9 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-9, lower-roman) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'■'",
  },
})

/** Numbering and bullet of a list item at level 10. */
export const textRootLevel10 = css({
  "&[data-list-item='number'] [data-list-prefix] > span:before": {
    content: "counter(list-level-10) '.'",
  },
  "&[data-list-item='bullet'] [data-list-prefix] > span:before": {
    content: "'●'",
  },
})

export const textRootLevel = [
  textRootLevel1,
  textRootLevel2,
  textRootLevel3,
  textRootLevel4,
  textRootLevel5,
  textRootLevel6,
  textRootLevel7,
  textRootLevel8,
  textRootLevel9,
  textRootLevel10,
] as const

export const textBlockWrapper = css({
  position: 'relative',
})

export const listPrefixWrapper = css({
  userSelect: 'none',
  whiteSpace: 'nowrap',
})

export const blockActionsOuter = css({
  lineHeight: 0,
  width: '25px',
  position: 'relative',
})

/**
 * Centres the actions on the first line of text. The offset is half the difference between the
 * height of a regular button (the cap height of text size 1 plus a space of 2 above and below)
 * and the cap height of text size 2, and so is negative.
 */
export const blockActionsInner = css({
  userSelect: 'none',
  position: 'absolute',
  right: 0,
  top: 'calc(0px - ((var(--sanity-font-text-1-line-height) - var(--sanity-font-text-1-ascender) - var(--sanity-font-text-1-descender) + var(--sui-space-2) * 2) - (var(--sanity-font-text-2-line-height) - var(--sanity-font-text-2-ascender) - var(--sanity-font-text-2-descender))) / 2)',
})

/** The indentation of a list level is set through `--pt-text-level`. */
export const textFlex = css({
  '&&': {
    position: 'relative',
    paddingLeft: 'calc(var(--pt-text-level, 0) * 32px)',
  },
})

export const changeIndicatorWrapper = css({
  position: 'absolute',
  width: 'var(--sui-space-2)',
  right: 0,
  top: 0,
  bottom: 0,
  paddingLeft: 'var(--sui-space-1)',
  paddingRight: 'var(--sui-space-2)',
  userSelect: 'none',
})

export const changeIndicatorWrapperHidden = css({
  display: 'none',
})
