import {css} from '#styled-system/css'

/** The trigger is within 3rem of the viewport's left edge, in the navbar and in the drawer. */
export const menu = css({
  '&&': {
    maxWidth: 'min(350px, calc(100vw - 3rem))',
    minWidth: '250px',
    overflowY: 'hidden',
  },
})

export const workspaceList = css({
  '&&': {
    overflowY: 'auto',
    maxHeight: '40vh',
  },
})

/** The row's margins leave room for the list's scrollbar, whose width the list reports. */
export const workspaceItem = css({
  '&&': {
    width: 'auto',
    marginLeft: '1rem',
    marginRight: 'calc(1.25rem - var(--workspace-list-scrollbar-width, 0px))',
    flexShrink: 0,
  },
})
