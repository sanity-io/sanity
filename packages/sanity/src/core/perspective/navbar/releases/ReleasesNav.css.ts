import {css} from '#styled-system/css'

export const releasesNavContainer = css({
  'position': 'relative',
  'alignItems': 'center',
  'gap': '2px',
  'padding': '2px',
  'margin': '-4px 0',
  '& a:hover, & button:hover': {
    position: 'relative',
    zIndex: 2,
  },
})
