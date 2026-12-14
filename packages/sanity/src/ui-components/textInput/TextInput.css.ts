import {css} from '#styled-system/css'

/**
 * A `@sanity/ui` 5 text input with icons, a prefix, a suffix or a clear button around it. The
 * input stays the bordered v5 element: the slots sit on top of its padding, and a prefix and a
 * suffix are boxes joined to its sides. The rules are unlayered like `@sanity/ui`'s component
 * styles, so one that overrides a property of the input repeats the class to beat their specificity.
 */
export const root = css({
  display: 'flex',
  alignItems: 'stretch',
  width: '100%',
})

export const field = css({
  position: 'relative',
  display: 'flex',
  flex: '1 1 auto',
  minWidth: 0,
})

export const input = css({
  'minWidth': 0,
  '&[data-has-icon]': {
    paddingLeft: 'calc(var(--sui-space-1) + 21px + var(--sui-space-1))',
  },
  '&[data-has-icon-right]': {
    paddingRight: 'calc(var(--sui-space-1) + 21px + var(--sui-space-1))',
  },
  '&[data-has-prefix]': {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  '&[data-has-suffix]': {
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
})

/** A plain input without a border, for a field that sits in a toolbar or a menu. */
export const borderless = css({
  '&&&': {
    borderColor: 'transparent',
  },
  '&&&:hover:not(:disabled):not(:read-only)': {
    borderColor: 'transparent',
  },
})

const slot = css.raw({
  position: 'absolute',
  top: 0,
  bottom: 0,
  display: 'flex',
  alignItems: 'center',
  color: 'var(--sui-foreground-low)',
})

export const iconSlot = css(slot, {
  left: 'var(--sui-space-1)',
  pointerEvents: 'none',
})

export const iconRightSlot = css(slot, {
  right: 'var(--sui-space-1)',
  pointerEvents: 'none',
})

export const clearSlot = css(slot, {
  right: '1px',
  top: '1px',
  bottom: '1px',
})

const affix = css.raw({
  display: 'flex',
  alignItems: 'center',
  flex: '0 0 auto',
  paddingInline: 'var(--sui-space-2)',
  font: 'var(--sui-form-element-text)',
  color: 'var(--sui-foreground-low)',
  backgroundColor: 'var(--sui-background-high)',
  border: '1px solid var(--sui-separator-high)',
})

export const prefixBox = css(affix, {
  borderRight: 0,
  borderTopLeftRadius: 'var(--sui-radius-2)',
  borderBottomLeftRadius: 'var(--sui-radius-2)',
})

export const suffixBox = css(affix, {
  borderLeft: 0,
  borderTopRightRadius: 'var(--sui-radius-2)',
  borderBottomRightRadius: 'var(--sui-radius-2)',
})
