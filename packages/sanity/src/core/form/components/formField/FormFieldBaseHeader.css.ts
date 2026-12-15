import {css} from '#styled-system/css'

/** Set inline by `FormFieldBaseHeader`, all in px */
export const floatingCardWidthVar = '--field-header-floating-card-width'
export const floatingCardVisibleWidthVar = '--field-header-floating-card-visible-width'
export const slotWidthVar = '--field-header-slot-width'
export const slotRightVar = '--field-header-slot-right'
export const presenceMaxWidthVar = '--field-header-presence-max-width'

export const root = css({
  // Prevent buttons from taking up extra vertical space
  'lineHeight': 1,
  'width': '100%',
  // For floating actions menu
  'position': 'relative',

  '& [data-ui="PresenceBox"]': {
    position: 'absolute',
    bottom: 0,
    right:
      'calc(var(--field-header-slot-width) + var(--field-header-floating-card-width) + {spacing.1})',
  },

  '@media (hover: hover)': {
    // If hover is supported, we hide the floating card by default, so only add space for it when it's visible.
    '& [data-ui="PresenceBox"]': {
      position: 'absolute',
      bottom: 0,
      right:
        'calc(var(--field-header-slot-width) + var(--field-header-floating-card-visible-width) + {spacing.1})',
    },
  },
})

export const contentBox = css({
  maxWidth: 'calc(100% - (var(--field-header-presence-max-width) + {spacing.1}))',
  minWidth: '75%',
})

export const slotBox = css({
  'position': 'absolute',
  'bottom': 0,
  'right': 'var(--field-header-slot-right)',

  '&[data-actions-visible]': {
    right: 'calc(var(--field-header-slot-right) + {spacing.1})',
  },
})

export const fieldActionsFloatingCard = css({
  'alignItems': 'center',
  'bottom': 0,
  'position': 'absolute',
  'right': 0,
  'transition': 'opacity 150ms ease',
  'lineHeight': 1,

  '@media (hover: hover)': {
    // If hover is supported, we hide the floating card by default
    // and only show it when it has focus within or when the field is hovered or focused.
    'opacity': 0,
    'pointerEvents': 'none',

    '& [data-ui="FieldActionsFlex"]': {
      opacity: 0,
    },

    '&[data-actions-visible="false"]:not(:focus-within)': {
      // Remove the shadow when the field actions are not visible
      boxShadow: 'none',

      // Since the field actions always will be present in the DOM (to make them focusable) –
      // they will always affect the width of the floating card, even when they are not visible.
      // Therefore, we remove the background of the floating card when the field actions are not visible.
      background: 'transparent',
    },

    // Remove the shadow when the field has comments but no actions
    '&[data-has-comments="true"]:not([data-has-actions="true"])': {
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

  '&[data-actions-visible="true"]': {
    '& [data-ui="FieldActionsFlex"]': {
      opacity: 1,
      pointerEvents: 'auto',
      width: 'max-content',
    },
  },
})

export const fieldActionsFlex = css({
  gap: 'inherit',
  transition: 'opacity 150ms ease',
})
