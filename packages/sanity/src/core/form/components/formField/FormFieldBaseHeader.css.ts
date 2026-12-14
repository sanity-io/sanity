import {css} from '#styled-system/css'

/** Set inline by `FormFieldBaseHeader` from what it measures. */
export const slotWidthVar = '--field-header-slot-width'
export const floatingCardWidthVar = '--field-header-floating-card-width'
export const hoverFloatingCardWidthVar = '--field-header-hover-floating-card-width'
export const presenceMaxWidthVar = '--field-header-presence-max-width'
export const slotRightVar = '--field-header-slot-right'

export const root = css({
  // Prevent buttons from taking up extra vertical space
  'lineHeight': 1,
  'width': '100%',
  // For floating actions menu
  'position': 'relative',

  '& [data-ui="PresenceBox"]': {
    position: 'absolute',
    bottom: 0,
    right: `calc(var(${slotWidthVar}) + var(${floatingCardWidthVar}) + var(--sui-space-1))`,
  },

  // If hover is supported, the floating card is hidden by default, so only add space for it when
  // it is visible.
  '@media (hover: hover)': {
    '& [data-ui="PresenceBox"]': {
      position: 'absolute',
      bottom: 0,
      right: `calc(var(${slotWidthVar}) + var(${hoverFloatingCardWidthVar}) + var(--sui-space-1))`,
    },
  },
})

export const contentBox = css({
  maxWidth: `calc(100% - var(${presenceMaxWidthVar}) - var(--sui-space-1))`,
  minWidth: '75%',
})

export const slotBox = css({
  position: 'absolute',
  bottom: 0,
  right: `var(${slotRightVar})`,
})

export const fieldActionsFloatingCard = css({
  'alignItems': 'center',
  'bottom': 0,
  'position': 'absolute',
  'right': 0,
  'transition': 'opacity 150ms ease',
  'lineHeight': 1,

  // If hover is supported, the floating card is hidden by default and only shown when it has
  // focus within, or when the field is hovered or focused.
  '@media (hover: hover)': {
    'opacity': 0,
    'pointerEvents': 'none',

    '& [data-ui="FieldActionsFlex"]': {
      opacity: 0,
    },

    // The field actions are always in the DOM (to stay focusable), so they always affect the
    // width of the floating card. Remove its background and shadow while they are not visible.
    '&&[data-actions-visible="false"]:not(:focus-within)': {
      boxShadow: 'none',
      background: 'transparent',
    },

    // Remove the shadow when the field has comments but no actions
    '&&[data-has-comments="true"]:not([data-has-actions="true"])': {
      boxShadow: 'none',
    },

    // Show the floating card when it has focus within (ie when field actions are focused).
    '&:focus-within': {
      'opacity': 1,
      'pointerEvents': 'auto',
      'width': 'max-content',

      '& [data-ui="FieldActionsFlex"]': {
        opacity: 1,
        pointerEvents: 'auto',
        width: 'max-content',
      },
    },
  },

  '&[data-visible="true"]': {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },

  '&[data-actions-visible="true"] [data-ui="FieldActionsFlex"]': {
    opacity: 1,
    pointerEvents: 'auto',
    width: 'max-content',
  },
})

export const fieldActionsFlex = css({
  gap: 'inherit',
  transition: 'opacity 150ms ease',
})
