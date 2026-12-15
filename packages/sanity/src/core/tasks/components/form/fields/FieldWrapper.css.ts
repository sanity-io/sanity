import {css} from '#styled-system/css'

export const fieldWrapperRoot = css({
  // Reset the padding of the field header content box
  '& [data-ui="fieldHeaderContentBox"]': {
    'padding': 0,

    '& label': {
      fontWeight: '{fontWeights.text.regular}',
    },
  },
})
