import {css} from '#styled-system/css'

export const statusBadge = css({
  '& > [data-ui="Text"]': {
    display: 'flex',
    alignItems: 'center',
    gap: '{spacing.2}',
    wordBreak: 'keep-all',
    whiteSpace: 'nowrap',
  },
})
