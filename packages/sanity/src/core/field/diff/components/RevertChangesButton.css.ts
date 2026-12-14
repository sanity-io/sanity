import {css} from '#styled-system/css'

/**
 * A quiet button that shows only its icon until it is hovered or focused: then its label appears and
 * the button turns critical. The rules repeat the class to beat the colours `Button.css.ts` sets.
 */
export const revertChangesButton = css({
  '&&&& [data-ui="Text"]': {
    display: 'none',
    fontWeight: 'normal',
  },
  '&&&&:not([data-disabled="true"]):hover, &&&&:not([data-disabled="true"]):focus': {
    '--button-enabled-bg': 'transparent',
    '--button-enabled-fg': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-enabled-border': 'transparent',
    '--button-enabled-icon': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-hovered-bg': 'transparent',
    '--button-hovered-fg': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-hovered-border': 'transparent',
    '--button-hovered-icon': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-pressed-bg': 'transparent',
    '--button-pressed-fg': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-pressed-border': 'transparent',
    '--button-pressed-icon': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-selected-bg': 'transparent',
    '--button-selected-fg': 'var(--sanity-color-solid-critical-enabled-bg)',
    '--button-selected-border': 'transparent',
    '--button-selected-icon': 'var(--sanity-color-solid-critical-enabled-bg)',
    '& [data-ui="Text"]': {
      display: 'block',
    },
  },
})
