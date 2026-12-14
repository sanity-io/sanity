import {css} from '#styled-system/css'

/** A link in the sentence that acts as a button: it opens a dialog, it does not navigate. */
export const linkButton = css({
  appearance: 'none',
  background: 'none',
  border: 0,
  color: 'inherit',
  cursor: 'pointer',
  font: 'inherit',
  padding: 0,
  textDecoration: 'underline',
})
