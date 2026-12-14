import {css} from '#styled-system/css'

// Without variants: the centre of the release avatar. The variants beta's menu sets
// `--releases-indicator-left` to 16px, the centre of its 21px leading column less half the line's
// width (`releasesMenuVariantsLayout`).
const INDICATOR_LEFT_OFFSET = '20px'
const INDICATOR_WIDTH = '1px'
const INDICATOR_BOTTOM_OFFSET = '4px'

// The state selectors each add an attribute over the one they refine, so they win by specificity
// and not by the order the atomic rules are emitted in.
export const releasesMenuItemIndicator = css({
  'position': 'relative',

  '--indicator-left': `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET})`,
  '--indicator-width': INDICATOR_WIDTH,
  '--indicator-color': 'var(--card-border-color)',
  '--indicator-bottom': INDICATOR_BOTTOM_OFFSET,

  '--indicator-in-range-height': '16.5px',

  '&[data-in-range]:not([data-last])::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 'var(--indicator-left)',
    width: 'var(--indicator-width)',
    height: 'var(--indicator-bottom)',
    backgroundColor: 'var(--card-border-color)',
  },
  '&[data-in-range][data-default-perspective]:not([data-last])::after': {
    height: 'calc(var(--indicator-bottom) + 12px)',
  },

  '&[data-in-range] > [data-ui-menu-item]': {
    position: 'relative',
  },
  '&[data-in-range] > [data-ui-menu-item]::before, &[data-in-range] > [data-ui-menu-item]::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 'var(--indicator-left)',
    width: 'var(--indicator-width)',
    backgroundColor: 'var(--card-border-color)',
  },
  '&[data-in-range] > [data-ui-menu-item]::before': {
    top: 0,
    height: 'var(--indicator-in-range-height)',
  },
  '&[data-in-range] > [data-ui-menu-item]::after': {
    top: 'var(--indicator-in-range-height)',
    bottom: 0,
  },

  '&[data-in-range][data-first] > [data-ui-menu-item]::after': {
    marginTop: '-3px',
    borderTopLeftRadius: INDICATOR_WIDTH,
    borderTopRightRadius: INDICATOR_WIDTH,
  },
  '&[data-in-range][data-first] > [data-ui-menu-item]::before': {
    display: 'none',
  },

  '&[data-in-range][data-last] > [data-ui-menu-item]::before': {
    // dot diameter (5px) - 1.6px stroke divided by 2
    paddingBottom: '1.7px',
    borderBottomLeftRadius: INDICATOR_WIDTH,
    borderBottomRightRadius: INDICATOR_WIDTH,
  },
  '&[data-in-range][data-last] > [data-ui-menu-item]::after': {
    display: 'none',
  },
})

// 4px padding + 33px release indicator width + 4px gap. The variants beta's menu starts the
// label where its release titles start, 33px (`releasesMenuVariantsLayout`). The doubled class
// wins over the `paddingLeft` prop on the box.
export const releasesMenuLabelIndicator = css({
  'position': 'relative',
  '&&': {
    paddingLeft: 'var(--releases-label-indent, 41px)',
  },
  '&[data-within-range]::before': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET})`,
    top: '-8px',
    bottom: `-${INDICATOR_BOTTOM_OFFSET}`,
    width: INDICATOR_WIDTH,
    backgroundColor: 'var(--card-border-color)',
  },
})
