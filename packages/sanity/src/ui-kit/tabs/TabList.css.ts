import {css} from '#styled-system/css'

/** The wrapper of the Base UI tabs root: it is not a box of its own, the list is */
export const tabListRoot = css({
  display: 'contents',
})

export const tabList = css({
  'display': 'flex',
  'flexWrap': 'wrap',
  'alignItems': 'center',
  'boxSizing': 'border-box',
  'maxWidth': '100%',
  // A gap of half the first step (`gap={0.5}`) is no step of the space scale
  '&[data-half-gap]': {
    gap: 'calc(({spacing.0} + {spacing.1}) / 2)',
  },
})
