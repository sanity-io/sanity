import {css} from '#styled-system/css'

export const placeholder = css({
  color: 'var(--sanity-color-input-default-enabled-placeholder)',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  textWrap: 'nowrap',
  display: 'block',
})

export const mentionsPopover = css({
  '&&[data-ui-popover-frame]': {
    // The gap from the caret on whichever side the browser places the menu (it can flip)
    marginBlock: 'var(--sui-space-1)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    width: '300px',
  },
})
