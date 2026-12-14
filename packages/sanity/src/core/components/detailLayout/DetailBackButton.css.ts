import {css} from '#styled-system/css'

/**
 * The bleed back-button carries its own horizontal padding, which would push the label right of
 * the title/table left edge. Cancel that padding so the button sits on the same hard left line as
 * everything below it, framing the pane.
 */
export const backButton = css({
  '&&': {
    marginLeft: '-8px',
  },
})
