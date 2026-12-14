import {css} from '#styled-system/css'

export const documentGroupPickerMenuPopover = css({
  display: 'flex',
  flexDirection: 'column',
  inlineSize: 'min(calc(var(--sui-container-0) * 1.5), calc(100vw - (var(--sui-space-3) * 2)))',
  maxBlockSize: '75vh',
})

export const documentGroupPickerButton = css({
  maxWidth: 'calc(100% - 50px)',
  textOverflow: 'ellipsis',
})
