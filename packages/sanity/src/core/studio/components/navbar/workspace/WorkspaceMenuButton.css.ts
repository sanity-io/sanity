import {css} from '#styled-system/css'

export const menu = css({
  '&&': {
    maxWidth: '350px',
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
    marginLeft: '1rem',
    marginRight: 'calc(1.25rem - var(--workspace-list-scrollbar-width, 0px))',
    flexShrink: 0,
  },
})
