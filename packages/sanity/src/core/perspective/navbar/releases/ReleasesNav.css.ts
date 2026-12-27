import {css} from '#styled-system/css'

export const releasesNavContainer = css({
  // Card's own `&:not([hidden]) {display: block}` is (0,2,0); the runtime-injected wrapper's
  // equally specific rule used to win by insertion order, so the class is doubled to (0,3,0).
  '&&:not([hidden])': {
    display: 'flex',
  },
  // Card injects `position`/`padding`/`margin` at (0,1,0) after this stylesheet; `&&` outranks it.
  '&&': {
    position: 'relative',
    alignItems: 'center',
    gap: '2px',
    padding: '2px',
    margin: '-4px 0',
  },
  '& a:hover, & button:hover': {
    position: 'relative',
    zIndex: 2,
  },
})
