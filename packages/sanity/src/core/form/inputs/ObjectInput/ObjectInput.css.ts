import {css} from '#styled-system/css'

/* Disable focus ring for the object block. We instead highlight the left border on the fieldset
  for level > 0 to signal that you have focused on the object */
export const rootStack = css({
  '&:focus': {
    outline: 'none',
  },
})

export const fieldGroupTabsWrapper = css({
  paddingBottom: '{spacing.4}',
})

// The negative margins here removes the extra space between the tabs and the fields when inside of a grid
export const fieldGroupTabsWrapperNested = css({
  marginBottom: 'calc({spacing.5} * -1)',
})

export const alignedBottomGrid = css({
  alignItems: 'flex-end',
})
