import * as stylex from '@stylexjs/stylex'

/**
 * The studio's container column: it keeps its content width up to the theme's container at its
 * size, centred in its parent. `size3` is the width of the releases tool's content.
 */
export const containerStyles = stylex.create({
  size3: {
    marginInline: 'auto',
    maxWidth: 'var(--sanity-container-3)',
    width: '100%',
  },
  size3Static: {
    flexBasis: 'auto',
    flexGrow: 0,
    flexShrink: 0,
    marginInline: 'auto',
    maxWidth: 'var(--sanity-container-3)',
    width: '100%',
  },
})
