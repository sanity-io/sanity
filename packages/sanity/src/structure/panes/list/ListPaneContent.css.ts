import {css} from '#styled-system/css'

/**
 * The studio authored `display: flex`, `align-items: center` and `gap: 1rem` here, but `Box`'s
 * own `display: block` has always won, so the divider has rendered as a title with the rule
 * below it. The flex declarations are left out to keep that rendering.
 */
export const dividerContainer = css({
  margin: '0.75rem 0 0.25rem 0',
})

export const divider = css({
  flex: 1,
  backgroundColor: 'var(--card-border-color)',
  height: '1px',
  margin: 0,
  border: 'none',
})

export const dividerTitle = css({
  paddingBottom: '0.75rem',
  paddingLeft: '0.5rem',
  paddingRight: '0.5rem',
})
