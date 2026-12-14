import {css} from '#styled-system/css'

export const ellipsisText = css({
  maxWidth: '120px',
})

/** A variant version's badge names the variant and the bundle, so it gets more room. */
export const variantEllipsisText = css({
  maxWidth: '220px',
})

/** The badge takes the tone's text and icon colours, not its surface. */
export const badgeSurface = css({
  '&&': {
    backgroundColor: 'transparent',
  },
})
