import {css} from '#styled-system/css'

/** The chip's text reads the ghost button's enabled colour of its tone, as v4's chip card did. */
export const chipTone = {
  positive: css({'--card-fg-color': 'var(--sanity-color-ghost-positive-enabled-fg)'}),
  caution: css({'--card-fg-color': 'var(--sanity-color-ghost-caution-enabled-fg)'}),
}
