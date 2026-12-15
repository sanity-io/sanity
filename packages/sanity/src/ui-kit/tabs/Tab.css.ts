import {css} from '#styled-system/css'

/**
 * A tab: a bleed button. Its `--card-*` variables come from `tabTone.css.ts` per tone and state, and
 * `data-selected` is the selected tab.
 */
export const tab = css({
  'appearance': 'none',
  'boxSizing': 'border-box',
  'position': 'relative',
  'display': 'block',
  'margin': '0',
  'padding': '0',
  'border': '0',
  'maxWidth': '100%',
  'font': 'inherit',
  'textAlign': 'center',
  'textDecoration': 'none',
  'outline': 'none',
  'cursor': 'default',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  '&:focus-visible': {
    boxShadow:
      'inset 0 0 0 {sizes.focus-ring.width} var(--card-focus-ring-color), inset 0 0 0 calc({sizes.focus-ring.width} * 2) var(--card-bg-color)',
  },
  '&[data-disabled]': {
    cursor: 'not-allowed',
  },
})

/** The line of a tab: icon, label and the right icon. Padding and gap are props */
export const tabContent = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  minWidth: '0',
})

export const tabLabel = css({
  display: 'block',
  minWidth: '0',
})

export const tabEllipsis = css({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

export const tabIcon = css({
  display: 'block',
  flexShrink: '0',
  color: 'var(--card-icon-color)',
})

export const tabMuted = css({
  color: 'var(--card-muted-fg-color)',
})
