import {css} from '#styled-system/css'

/**
 * The portal element of a popup that does not trap focus (a popover, a menu, an autocomplete).
 * Base UI puts focus guards, tabbable `span`s, before and after the popup in it, to move the focus
 * between the popup and its trigger. The kit's popups are anchored to a plain element and have no
 * Base UI trigger, so a guard has nowhere to send the focus to, and Tab stops on it. The guards of
 * a modal `Dialog` trap focus and stay.
 */
export const popupPortal = css({
  '& > [data-base-ui-focus-guard]': {display: 'none'},
})

/**
 * Where a popup with `portal={false}` renders: in place, in an element that is not a box of its
 * own, so that the popup sits where the component was rendered, as in `@sanity/ui`.
 */
export const inlinePortal = css({
  display: 'contents',
})
