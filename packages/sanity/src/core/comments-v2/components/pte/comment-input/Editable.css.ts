import {css} from '#styled-system/css'

export const placeholderWrapper = css({
  color: '{colors.input.default.enabled.placeholder}',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  textWrap: 'nowrap',
  display: 'block',
})

export const mentionsPopover = css({
  '&[data-placement="bottom"]': {
    transform: 'translateY({spacing.1})',
  },

  '&[data-placement="top"]': {
    transform: 'translateY(calc({spacing.1} * -1))',
  },

  '& [data-ui="Popover__wrapper"]': {
    borderRadius: '{radii.3}',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    position: 'relative',
    width: '300px', // todo: improve
  },
})
