import {css} from '#styled-system/css'

const base = css.raw({
  position: 'absolute',
  borderRadius: 'var(--sui-radius-3)',
  top: 'calc(var(--sui-space-2) * -1)',
  bottom: 'calc(var(--sui-space-1) * -2)',
  right: 'var(--sui-space-1)',
  backgroundColor: 'color-mix(in srgb, var(--sanity-palette-yellow-500) 20%, transparent)',
  pointerEvents: 'none',
})

export const highlightBlock = css(base, {
  left: 'var(--sui-space-1)',
})

export const highlightBlockFullScreen = css(base, {
  left: 'calc(var(--sui-space-4) + var(--sui-space-1))',
})
