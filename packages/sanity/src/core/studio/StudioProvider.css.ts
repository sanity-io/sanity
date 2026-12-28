import {css} from '#styled-system/css'

/**
 * The element `ui5`'s stylesheet is scoped to. It renders no box of its own, so the host's
 * element keeps laying out the studio, while its tokens and `color-scheme` still inherit through it.
 */
export const studioUiScope = css({display: 'contents'})
