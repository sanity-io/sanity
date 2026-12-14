import {css} from '#styled-system/css'

export const documentGroupPickerMenuPopover = css({
  display: 'flex',
  flexDirection: 'column',
  inlineSize: 'min(calc({sizes.container.0} * 1.5), calc(100vw - ({spacing.3} * 2)))',
  maxBlockSize: '75vh',
})
