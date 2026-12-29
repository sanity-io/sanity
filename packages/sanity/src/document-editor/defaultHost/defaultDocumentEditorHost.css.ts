import {css} from '#styled-system/css'

export const pane = css({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  minWidth: 0,
  overflow: 'hidden',
  position: 'relative',
})

export const paneContent = css({
  flex: 1,
  minHeight: 0,
  outline: 'none',
  position: 'relative',
})

export const paneFooter = css({
  'bottom': 0,
  // Layer sets `position: relative` on itself
  '&&': {
    position: 'sticky',
  },
})
