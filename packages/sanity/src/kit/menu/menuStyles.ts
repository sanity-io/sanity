import {primitives, semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

export const menuStyles = stylex.create({
  content: {
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    maxWidth: 'calc(100vw - 16px)',
    minWidth: 'var(--anchor-width, 0)',
    outlineStyle: 'none',
  },
  dark: {colorScheme: 'dark'},
  light: {colorScheme: 'light'},
  matchWidth: {width: 'var(--anchor-width)'},
  width: (width: string) => ({width}),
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
    width: '100%',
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
