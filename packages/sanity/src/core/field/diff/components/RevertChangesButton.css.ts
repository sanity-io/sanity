import {css} from '#styled-system/css'

const REVEAL = {
  '--card-fg-color': '{colors.solid.critical.enabled.bg}',
  '--card-bg-color': 'transparent',
  '--card-border-color': 'transparent',

  '& > span > span > span:not([data-ui])': {
    display: 'block',
  },
} as const

/**
 * The label of the button is the one `span` of the kit `Button` row that has no `data-ui`: it only
 * shows while the button is hovered or focused.
 */
export const revertChangesButton = css({
  '& [data-ui="Text"]': {
    fontWeight: 'normal',
  },

  '& > span > span > span:not([data-ui])': {
    display: 'none',
  },

  // Repeats the kit's own state exclusions: its hover colours come from a rule with four
  // pseudo-classes, which a plain doubled class does not beat
  '&&:not([data-disabled="true"]):not([data-selected]):not(:active):hover': REVEAL,
  '&&:not([data-disabled="true"]):focus': REVEAL,
})
