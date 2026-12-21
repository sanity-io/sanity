import {css} from '#styled-system/css'

/** Set inline by `InspectInspector` from the theme: the size of the JSON tree's code font */
export const codeFontSizeVar = '--inspect-inspector-code-font-size'

/** Set inline by `InspectInspector` from the theme: the line height of the JSON tree's code font */
export const codeLineHeightVar = '--inspect-inspector-code-line-height'

/**
 * Holds a line's Copy button. It stays in the flow and takes the room of the line's height whether
 * shown or not, so hovering a line never moves its text, and shows while the line is hovered or
 * the button has focus. Screens that cannot hover always show it. It sets the code font size of
 * its own, as the root line's key hides its text with a font size of 0.
 */
export const copyValueActions = css({
  'display': 'inline-flex',
  'alignItems': 'center',
  'height': `var(${codeLineHeightVar})`,
  'fontSize': `var(${codeFontSizeVar})`,
  'marginLeft': '0.5em',
  'verticalAlign': 'top',
  'opacity': 0,
  'pointerEvents': 'none',
  'transition': 'opacity 120ms ease',
  '.json-inspector__line:hover &': {
    opacity: 1,
    pointerEvents: 'auto',
  },
  '&:focus-within': {
    opacity: 1,
    pointerEvents: 'auto',
  },
  // On an object's or array's line it sits in the key, which `copyValueLayout` lays out
  '.json-inspector__leaf_composite > .json-inspector__line > .json-inspector__key &': {
    order: 1,
  },
  '@media (hover: none)': {
    opacity: 1,
    pointerEvents: 'auto',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
})

export const copyValueButton = css({
  'appearance': 'none',
  'display': 'inline-flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'width': `var(${codeLineHeightVar})`,
  'height': `var(${codeLineHeightVar})`,
  'margin': '0',
  'padding': '0',
  'border': 'none',
  'borderRadius': '3px',
  'background': 'none',
  'color': 'var(--card-muted-fg-color)',
  'cursor': 'pointer',
  'fontSize': `var(${codeLineHeightVar})`,
  '& svg': {
    display: 'block',
  },
  '&:hover': {
    background: 'color-mix(in srgb, var(--card-fg-color) 10%, transparent)',
    color: 'var(--card-fg-color)',
  },
  '&:focus-visible': {
    outline: '1px solid var(--card-focus-ring-color)',
    outlineOffset: '-1px',
    color: 'var(--card-fg-color)',
  },
})

/**
 * The tree renders no label after an object's or array's summary, so their Copy button is in the
 * key's label. The key's children join the line's flex layout, which puts the button last. The
 * toggle keeps its trailing space, which a flex item would otherwise drop, and the summary stays
 * whole when a long key wraps.
 *
 * The root line, the document, shows no key: its `root` text is hidden, and the `:` after it,
 * which has no element of its own, takes no room with a font size of 0. A line height of 0 keeps
 * that `:` from making the line taller, as it would sit on the baseline of a 0-height font.
 */
export const copyValueLayout = css({
  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line': {
    display: 'flex',
    alignItems: 'center',
  },
  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line::before': {
    whiteSpace: 'pre',
  },
  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line > .json-inspector__key':
    {
      display: 'contents',
    },
  '& .json-inspector .json-inspector__leaf_composite > .json-inspector__line > .json-inspector__value':
    {
      flexShrink: 0,
    },
  '& .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key': {
    fontSize: '0',
    lineHeight: '0',
  },
  '& .json-inspector > .json-inspector__leaf_root > .json-inspector__line > .json-inspector__key > span:first-child':
    {
      display: 'none',
    },
})
