import {css} from '#styled-system/css'

/**
 * A row of a menu: a button or a link. Its `--card-*` variables come from `selectableTone.css.ts`
 * (per `data-tone` and state), and the row paints and writes with them, as the rows of a card do.
 */
export const menuItem = css({
  'appearance': 'none',
  'boxSizing': 'border-box',
  'display': 'block',
  'margin': '0',
  'padding': '0',
  'border': '0',
  'font': 'inherit',
  'textAlign': 'inherit',
  'textDecoration': 'none',
  'outline': 'none',
  'cursor': 'default',
  'backgroundColor': 'var(--card-bg-color)',
  'color': 'var(--card-fg-color)',
  '&[data-as=button]': {
    width: '100%',
  },
  '&[data-disabled]': {
    cursor: 'not-allowed',
  },
})

/** The line of a row: icon, text, hotkeys and the right icon. Padding and gap are props */
export const menuItemContent = css({
  display: 'flex',
  alignItems: 'center',
  boxSizing: 'border-box',
  minWidth: '0',
})

export const menuItemChildren = css({
  display: 'block',
  boxSizing: 'border-box',
})

export const menuItemText = css({
  flex: '1',
  minWidth: '0',
  display: 'block',
})

export const menuItemEllipsis = css({
  display: 'block',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
})

/** An icon in a text-sized box: `text.css.ts` sizes the svg and offsets it */
export const menuItemIcon = css({
  display: 'block',
  flexShrink: '0',
  color: 'var(--card-icon-color)',
})

export const hotkeys = css({
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: '0',
  gap: '2px',
  // The keys are taller than the line of text; the row keeps its height
  marginBlock: '-4px',
})

export const hotkey = css({
  display: 'inline-block',
  boxSizing: 'border-box',
  margin: '0',
  padding: '{spacing.1}',
  fontFamily: '{fonts.mono}',
  fontSize: '{fontSizes.code.0}',
  lineHeight: '{lineHeights.code.0}',
  fontWeight: '{fontWeights.code.regular}',
  color: 'var(--card-kbd-fg-color)',
  backgroundColor: 'var(--card-kbd-bg-color)',
  border: '1px solid var(--card-kbd-border-color)',
  borderRadius: '{radii.2}',
})

/** The subtitle sits closer to the title than a line gap */
export const menuItemSubtitle = css({
  marginTop: '2px',
})

export const menuItemColumn = css({
  display: 'flex',
  flexDirection: 'column',
  flex: '1',
  minWidth: '0',
})
