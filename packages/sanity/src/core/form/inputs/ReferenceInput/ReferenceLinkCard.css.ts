import {css} from '#styled-system/css'

/**
 * The min-height avoids layout jumps while previews are loading. `TextWithTone` sets its own
 * colour, so the states of the card have to hand the colour back to the card.
 */
export const referenceLinkCard = css({
  'minHeight': '33px',
  'position': 'relative',
  '&[data-selected], &[data-pressed], &:active': {
    '& [data-ui="TextWithTone"]': {
      color: 'inherit',
    },
  },
})
