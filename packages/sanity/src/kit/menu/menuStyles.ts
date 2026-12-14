import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

export const menuStyles = stylex.create({
  content: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 'var(--anchor-width, 0)',
    outlineStyle: 'none',
  },
  contents: {display: 'contents'},
  // With a header, a footer or a list region, the list scrolls and the popup does not
  sectioned: {overflow: 'hidden'},
  pinned: {flexShrink: 0},
  list: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 'auto',
    minHeight: 0,
    overflowX: 'hidden',
    overflowY: 'auto',
  },
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  matchWidth: {width: 'var(--anchor-width)'},
  item: {
    alignItems: 'center',
    appearance: 'none',
    borderColor: 'transparent',
    borderStyle: 'solid',
    borderWidth: primitives['--sanity-size-border-width'],
    boxSizing: 'border-box',
    cursor: 'default',
    display: 'flex',
    fontFamily: primitives['--sanity-font-family-sans'],
    fontWeight: primitives['--sanity-font-text-weight-regular'],
    margin: 0,
    outlineStyle: 'none',
    textAlign: 'start',
    textDecoration: 'none',
  },
  // The row's colours are the `--card-*` vars of its tone and state, as in v4, so what is inside
  // the row (a `Text`, an `Icon`, a `var(--card-bg-color)` consumer) follows them
  itemSurface: {
    '--item-icon-color': 'var(--card-icon-color)',
    '--item-muted-fg-color': 'var(--card-muted-fg-color)',
    'backgroundColor': 'var(--card-bg-color)',
    'color': 'var(--card-fg-color)',
  },
  itemDisabled: {
    cursor: 'not-allowed',
  },
  icon: {
    alignItems: 'center',
    color: 'var(--item-icon-color, currentcolor)',
    display: 'flex',
    flexShrink: 0,
  },
  text: {
    flex: 1,
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  hotkeys: {
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    gap: primitives['--sanity-space-1'],
  },
  separator: {
    backgroundColor: semantic['--sanity-color-surface-default-border'],
    border: 0,
    flexShrink: 0,
    height: primitives['--sanity-size-border-width'],
    marginBlock: primitives['--sanity-space-1'],
    marginInline: 0,
  },
})
