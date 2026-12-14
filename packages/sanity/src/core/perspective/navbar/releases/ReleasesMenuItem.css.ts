import {css} from '#styled-system/css'

/**
 * The visibility toggle inside a menu row: it paints the row, not its own button colours. The kit
 * button sets its `--card-*` variables for the hovered, pressed and selected states with up to five
 * pseudo-class selectors, so the six classes here (0,6,0) win in every state.
 */
export const toggleLayerButton = css({
  '&&&&&&': {
    '--card-fg-color': 'inherit',
    '--card-icon-color': 'inherit',
    'backgroundColor': 'inherit',
  },
})

/** The toggle of a layer that is shown stays hidden until the row is hovered or focused. */
export const toggleLayerButtonRestHidden = css({
  'opacity': 0,
  '[data-ui="MenuItem"]:hover &, [data-ui="MenuItem"][data-hovered] &': {
    opacity: 1,
  },
})

/** The release icon sits on top of the layer line, so it needs the row's background. */
export const iconWrapper = css({
  'position': 'relative',
  'zIndex': 1,
  'borderRadius': '50%',
  '& svg': {
    backgroundColor: 'var(--card-bg-color)',
  },
})

export const iconWrapperExcluded = css({
  opacity: 0,
})

/**
 * In the variants beta's menu, on the selected fill (the selected release, or the row under the
 * pointer or keyboard focus) the release icon takes the row's text colour, like the row's other
 * icons. The avatar sets its colour inline on the svg, so only `!important` beats it.
 */
export const iconWrapperVariantsLayout = css({
  '[data-ui="MenuItem"][data-selected] &': {
    '& svg': {
      '--card-icon-color': 'var(--card-fg-color) !important',
      '--icon-color': 'var(--card-fg-color) !important',
    },
  },
})
