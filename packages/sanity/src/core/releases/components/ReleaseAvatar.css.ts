import {css} from '#styled-system/css'

/**
 * Colours the icon with the tone the avatar sets in `--release-avatar-icon-color`; the kit `Icon`
 * does not read `--card-icon-color`. Doubled to beat the icon's own `color`. Negative margins
 * trim standalone glyphs to cap height. A `Button` or `MenuButton` wraps its icon in a trimmed
 * `Text`, which expects an inline svg: override the kit's block layout in that subtree. The
 * document header's release pills are `MenuButton`s, so they are matched too.
 */
export const releaseAvatarIcon = css({
  '&&': {
    color: 'var(--release-avatar-icon-color)',
  },
  '[data-ui="Button"] [data-ui="Text"] &, [data-ui="MenuButton"] [data-ui="Text"] &': {
    display: 'inline',
  },
})
