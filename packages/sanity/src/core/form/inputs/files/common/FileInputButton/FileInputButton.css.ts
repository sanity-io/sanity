import {css} from '#styled-system/css'

// `&&`: the kit's `Button` declares `position` and `display` for its content spans with the
// specificity of a class and an element.
export const fileButton = css({
  '&:not([data-disabled="true"]):focus-within': {
    boxShadow:
      'inset 0 0 0 max(0px, calc({spacing.focus-ring.offset} * -1)) var(--card-focus-ring-color), inset 0 0 0 {sizes.size.border-width} var(--card-border-color), 0 0 0 max(0px, {spacing.focus-ring.offset}) var(--card-bg-color), 0 0 0 max(0px, calc({spacing.focus-ring.offset} + {sizes.focus-ring.width})) var(--card-focus-ring-color)',
  },

  // The underlying file input is rendered as children within a Button component. The below
  // visibly hides it by targeting the input's parent <span> element, which is added by the
  // Button component.
  // TODO: refactor, avoid nth-child selector usage
  '&& > span:nth-child(2)': {
    overflow: 'clip',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    position: 'absolute',
    minWidth: 0,
    display: 'block',
    appearance: 'none',
    padding: 0,
    margin: 0,
    border: 0,
    opacity: 0,
  },
})
