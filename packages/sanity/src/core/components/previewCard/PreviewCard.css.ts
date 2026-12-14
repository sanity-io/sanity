import {css} from '#styled-system/css'

/**
 * TextWithTone uses its own logic to set colour, and we therefore need to override it to take
 * the colour of the selected, pressed and active states.
 */
export const previewCard = css({
  '&[data-selected], &[data-pressed], &:active': {
    '& [data-ui="TextWithTone"]': {
      color: 'inherit',
    },
  },
})

/** Avoids layout jumps while previews are loading. */
export const referenceInputPreviewCard = css({
  minHeight: '36px',
})
