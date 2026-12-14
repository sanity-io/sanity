import {css} from '#styled-system/css'

// Without variants: the centre of the release avatar. The variants beta's menu sets
// `--releases-indicator-left` to 16px, the centre of its 21px leading column less half the line's
// width (`releasesMenuVariantsLayout`).
const INDICATOR_LEFT_OFFSET = '20px'
const INDICATOR_WIDTH = '1px'
const INDICATOR_BOTTOM_OFFSET = '4px'

export const menuItemIndicator = css({
  '--indicator-left': `var(--releases-indicator-left, ${INDICATOR_LEFT_OFFSET})`,
  '--indicator-width': INDICATOR_WIDTH,
  '--indicator-color': 'var(--card-border-color)',
  '--indicator-bottom': INDICATOR_BOTTOM_OFFSET,
  '--indicator-in-range-height': '16.5px',
  'position': 'relative',
})

/** The line that joins this row to the next one, below the row. */
export const menuItemIndicatorJoinsNext = css({
  '&::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 'var(--indicator-left)',
    width: 'var(--indicator-width)',
    height: 'var(--indicator-after-height, var(--indicator-bottom))',
    backgroundColor: 'var(--card-border-color)',
  },
})

/** The default perspective's line reaches into the section below. */
export const menuItemIndicatorDefaultPerspective = css({
  '--indicator-after-height': 'calc(var(--indicator-bottom) + 12px)',
})

export const menuItemIndicatorInRange = css({
  '& > [data-ui="MenuItem"]': {
    position: 'relative',
  },
  '& > [data-ui="MenuItem"]::before, & > [data-ui="MenuItem"]::after': {
    content: '""',
    display: 'block',
    position: 'absolute',
    left: 'var(--indicator-left)',
    width: 'var(--indicator-width)',
    backgroundColor: 'var(--card-border-color)',
  },
  '& > [data-ui="MenuItem"]::before': {
    top: 0,
    height: 'var(--indicator-in-range-height)',
  },
  '& > [data-ui="MenuItem"]::after': {
    top: 'var(--indicator-in-range-height)',
    bottom: 0,
  },
})

/** Doubled: the first and last rows override the in-range lines on the same pseudo-elements. */
export const menuItemIndicatorFirst = css({
  '&& > [data-ui="MenuItem"]::after': {
    marginTop: '-3px',
    borderTopLeftRadius: INDICATOR_WIDTH,
    borderTopRightRadius: INDICATOR_WIDTH,
  },
  '&& > [data-ui="MenuItem"]::before': {
    display: 'none',
  },
})

export const menuItemIndicatorLast = css({
  '&& > [data-ui="MenuItem"]::before': {
    // dot diameter (5px) - 1.6px stroke divided by 2
    paddingBottom: '1.7px',
    borderBottomLeftRadius: INDICATOR_WIDTH,
    borderBottomRightRadius: INDICATOR_WIDTH,
  },
  '&& > [data-ui="MenuItem"]::after': {
    display: 'none',
  },
})

/**
 * 4px padding + 33px release indicator width + 4px gap. The variants beta's menu starts the label
 * where its release titles start, 33px (`releasesMenuVariantsLayout`). Doubled to win over the
 * padding the call site passes.
 */
export const menuLabelIndicator = css({
  'position': 'relative',
  '&&': {
    paddingLeft: 'var(--releases-label-indent, 41px)',
  },
})

export const menuLabelIndicatorWithinRange = css({
  '&::before': {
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
