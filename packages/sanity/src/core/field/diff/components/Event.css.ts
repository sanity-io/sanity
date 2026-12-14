import {css} from '#styled-system/css'

export const iconBox = css({
  'backgroundColor': 'var(--event-icon-box-bg-color)',
  'boxShadow': '0 0 0 1px var(--card-bg-color)',

  'position': 'absolute',
  'width': '{sizes.size.avatar.0}',
  'height': '{sizes.size.avatar.0}',
  'right': '-3px',
  'bottom': '-3px',
  'borderRadius': '50%',

  '& svg': {
    color: 'var(--event-icon-box-fg-color)',
  },
})

export const avatarSkeleton = css({
  '&&': {
    borderRadius: '50%',
    width: '{sizes.size.avatar.1}',
    height: '{sizes.size.avatar.1}',
  },
})

export const nameSkeleton = css({
  '&&': {
    width: '6ch',
    height: '{lineHeights.text.0}',
  },
})
