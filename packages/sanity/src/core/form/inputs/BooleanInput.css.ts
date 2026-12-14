import {css} from '#styled-system/css'

export const centerAlignedBox = css({
  alignSelf: 'center',
})

/**
 * A switch with no value: the thumb sits halfway between its off and on positions. The thumb of
 * `@sanity/ui` 5's switch is the `::before` of its root, 7px wide, and moves by `translate`.
 */
export const mixedSwitch = css({
  '&&::before': {
    translate: 'calc(var(--sui-width) / 2 - 62.5%)',
  },
})
