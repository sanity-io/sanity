import {css} from '#styled-system/css'

/** Updates the padding and font weight of the field header content box. */
export const fieldWrapperRoot = css({
  // Reset the padding of the field header content box
  '& [data-ui="fieldHeaderContentBox"]': {
    'padding': 0,
    '& label': {
      fontWeight: 'var(--sanity-font-text-weight-regular)',
    },
  },
})
