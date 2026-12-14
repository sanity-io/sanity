import {css} from '#styled-system/css'

/**
 * For the variant banners: the sentence may narrow below its longest unbreakable run (an inline
 * name chip), so a chip truncates inside the banner instead of widening it. A child selector,
 * which the layout props cannot express.
 */
export const contentTruncatesChips = css({
  '& > *': {
    minWidth: 0,
    maxWidth: '100%',
  },
})

/**
 * Resets a banner's tint around a filled action: no fill and no shadow of its own, so the button
 * sits on the banner's tint.
 */
export const neutralAction = css({
  '&&': {
    background: 'transparent',
    boxShadow: 'none',
  },
})
