import {css} from '#styled-system/css'

/** `@sanity/ui` `radius="full"`. Large enough that the 31px controls become a pill. */
const pillRadius = '9999px'

/**
 * The height of the controls in the pill. With the border the chip is 33px tall, as tall as the
 * classic releases pill.
 */
const pillHeight = '31px'

/**
 * Centers the trigger and the clear control in the pill, and clips their
 * hover fill to it. The clip also cuts off a square focus ring at the
 * corners, so each control rounds the corners that meet the pill.
 */
export const perspectiveButtonCard = css({
  'overflow': 'hidden',
  // A block-level card stretches to its parent. The chip should stay as wide
  // as the trigger, including when it is not a flex item.
  'width': 'fit-content',
  '&&': {
    alignItems: 'center',
  },
})

/**
 * In the navbar row, whose buttons are 25px tall. Like the classic releases pill, the 33px chip
 * overhangs them by 4px above and below, into the navbar's padding, so it does not make the
 * navbar taller. The `&&` wins over the card's own margin.
 */
export const perspectiveButtonCardInline = css({
  '&&': {
    marginBlock: '-4px',
  },
})

/**
 * `fullWidth`: the chip fills its parent instead of fitting the trigger. The nav drawer stacks
 * these chips, so they keep their full height there instead of overhanging their neighbours.
 */
export const perspectiveButtonCardFullWidth = css({
  '&&': {
    width: '100%',
  },
})

/** Hairline between the trigger and the clear control. */
export const perspectiveButtonDivider = css({
  width: '1px',
  height: pillHeight,
  alignSelf: 'stretch',
  backgroundColor: 'var(--card-border-color)',
})

/**
 * Clear control. The button root ships `padding: 0`, and the padding prop is
 * applied to the inner span — `&&` wins on both, so this padding is the one
 * that shows.
 */
export const perspectiveButtonClear = css({
  '&&': {
    height: pillHeight,
    padding: '0 2px',
    borderTopRightRadius: pillRadius,
    borderBottomRightRadius: pillRadius,
    borderTopLeftRadius: '0',
    borderBottomLeftRadius: '0',
  },
  '& [data-sanity-icon]': {
    transform: 'scale(0.65)',
  },
})

/**
 * Trigger. The button root ships `padding: 0` and `radius={0}`; `&&` wins
 * over both. The left corners follow the pill. The right corners do too when
 * this is the only control — a clear button beside it keeps that edge square.
 */
export const perspectiveButtonTrigger = css({
  '&&': {
    height: pillHeight,
    paddingLeft: '6px',
    paddingRight: '4px',
    borderTopLeftRadius: pillRadius,
    borderBottomLeftRadius: pillRadius,
  },
  '&:only-child': {
    borderTopRightRadius: pillRadius,
    borderBottomRightRadius: pillRadius,
  },
})

/**
 * `fullWidth`: the trigger takes the width the clear control leaves. The label's box (the only
 * child of the button's content row that holds a text block, between the icon and the caret) takes
 * the rest of the row and may shrink below its text, so a long label truncates with an ellipsis
 * and the caret stays at the far edge.
 */
export const perspectiveButtonTriggerFullWidth = css({
  '&&': {
    flex: '1',
    minWidth: 0,
  },
  '& > span > span > span:has(> [data-ui="Text"])': {
    flex: '1',
    minWidth: 0,
  },
})
