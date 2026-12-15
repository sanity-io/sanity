import {css} from '#styled-system/css'

// Card sets `position` and `background-color` on its own class; the doubled class wins those ties
// by specificity the way the runtime-injected wrapper used to by insertion order.
const stickyCardRaw = css.raw({
  'zIndex': 2,
  '&&': {
    position: 'sticky',
    background: 'var(--card-bg-color)',
  },
})

export const stickyTopCard = css(stickyCardRaw, {
  top: 0,
})

export const stickyBottomCard = css(stickyCardRaw, {
  bottom: 0,
})
