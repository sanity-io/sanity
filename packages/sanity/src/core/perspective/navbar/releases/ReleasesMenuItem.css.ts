import {css} from '#styled-system/css'

/**
 * Not a ghost of the row's own colours: on a selected or hovered row the toggle takes the row's
 * text colour and background, as the button inherits from it. The repeated class beats the studio
 * button's own colours at rest; the hover rule matches that button's hover selector so the toggle
 * keeps its text and icon colour there too.
 */
export const toggleLayerButton = css({
  '&&&&&': {
    '--button-icon-color': 'inherit',
    'backgroundColor': 'inherit',
    'color': 'inherit',
  },
  '@media (hover: hover)': {
    '&&&&&:not(:disabled):not([data-disabled="true"]):not([data-selected]):hover': {
      '--button-icon-color': 'inherit',
      'color': 'inherit',
    },
  },
  '&[data-hidden-at-rest]': {
    opacity: 0,
  },
  '[data-ui-menu-item]:is(:hover, :focus-visible, [data-hovered]) &': {
    opacity: 1,
  },
})

export const iconWrapper = css({
  'position': 'relative',
  'zIndex': 1,
  'borderRadius': '50%',
  // The icon needs a background to visually sit on top of the line indicator
  '& svg': {
    backgroundColor: 'var(--card-bg-color)',
  },
  // On the row's own fill (the selected row, or the one under the pointer or keyboard focus) the
  // icon sits on the row's background, not the menu's
  '[data-ui-menu-item]:is([aria-current="true"], :hover, :focus-visible) &': {
    '& svg': {
      backgroundColor: 'var(--sui-background-color)',
    },
  },
  // In the variants beta's menu, on the selected fill (the selected release, or the row under the
  // pointer or keyboard focus) the release icon takes the row's text colour, like the row's other
  // icons. The avatar sets its colour inline on the svg, so only !important beats it.
  '[data-ui-menu-item]:is([data-selected], :hover, :focus-visible) &': {
    '&[data-variants-layout] svg': {
      '--card-icon-color': 'var(--card-fg-color) !important',
      '--icon-color': 'var(--card-fg-color) !important',
    },
  },
})
