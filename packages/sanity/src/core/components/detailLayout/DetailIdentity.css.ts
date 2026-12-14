import {css} from '#styled-system/css'

/**
 * Bounded, four-line description: title + up to four lines makes the identity block sit at (and
 * never exceed) the height of the properties panel beside it, so the top band is one even zone.
 * Full text lives in the hover tooltip; max-width keeps the line length fixed rather than
 * stretching across the whole pane.
 *
 * This is a plain element rather than `Text` on purpose: `Text` forces its own `display`, which
 * defeats `-webkit-line-clamp` (that needs `display: -webkit-box`) and collapses the box, clipping
 * the first line. Owning the element lets the clamp work correctly.
 */
export const clampedDescription = css({
  lineClamp: 4,
  maxWidth: '560px',
  margin: 0,
  fontFamily: 'var(--sui-sans)',
  fontSize: 'var(--sanity-font-text-2-font-size)',
  lineHeight: 'var(--sanity-font-text-2-line-height)',
  color: 'var(--card-muted-fg-color)',
})

export const tooltipDescription = css({
  whiteSpace: 'pre-wrap',
})

export const placeholderTitle = css({
  opacity: 0.5,
})
