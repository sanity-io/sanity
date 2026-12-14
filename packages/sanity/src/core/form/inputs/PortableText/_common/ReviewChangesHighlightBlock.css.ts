import {css} from '#styled-system/css'

export const root = css({
  position: 'absolute',
  borderRadius: '{radii.3}',
  top: '{spacing.-2}',
  bottom: 'calc({spacing.1} * -2)',
  right: '{spacing.1}',
  backgroundColor:
    'color-mix(in srgb, light-dark({colors.palette.yellow.500}, {colors.palette.yellow.400}) 20%, transparent)',
  pointerEvents: 'none',
})

export const left = css({
  left: '{spacing.1}',
})

export const leftFullscreen = css({
  left: 'calc({spacing.4} + {spacing.1})',
})
