import {css} from '#styled-system/css'

export const formBuilderRoot = css({
  // Update spacing for the form builder
  '& > [data-ui="VStack"]': {
    gap: 'var(--sui-space-4)',
  },
})
