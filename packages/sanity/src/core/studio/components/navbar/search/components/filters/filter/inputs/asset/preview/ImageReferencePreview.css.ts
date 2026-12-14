import {css} from '#styled-system/css'

/** A square frame with a checkered background, so transparent images stay visible. */
export const container = css({
  backgroundImage:
    'repeating-conic-gradient(var(--card-bg-color) 0% 25%, var(--card-muted-bg-color) 0% 50%)',
  backgroundPosition: '50% 50%',
  backgroundSize: 'var(--sui-space-3) var(--sui-space-3)',
  paddingBottom: '100%',
  position: 'relative',
})

export const image = css({
  display: 'block',
  height: '100%',
  left: 0,
  objectFit: 'contain',
  position: 'absolute',
  top: 0,
  width: '100%',
})
