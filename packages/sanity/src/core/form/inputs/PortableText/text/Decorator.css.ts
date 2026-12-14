import {css} from '#styled-system/css'

/**
 * `GlobalStyle` pins every strong and b to the medium text weight so studio chrome stays quiet.
 * In the editor that leaves this decorator at 500 against body text at 400, which is hard to tell
 * apart, especially in dark mode. `bolder` is the user-agent step: 700 on regular text, and 900
 * on headings that are already 700, so a strong heading does not get lighter.
 *
 * The blend of the code decorator (`--pt-blend-mode`) is set by the compositor from the colour
 * scheme.
 */
export const decorator = css({
  "&[data-mark='strong']": {
    fontWeight: 'bolder',
  },

  /* Make sure the annotation styling is visible */
  "&[data-mark='code']": {
    color: 'inherit',
    mixBlendMode: '[var(--pt-blend-mode, multiply)]',
  },
})
