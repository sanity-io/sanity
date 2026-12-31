import {css} from '#styled-system/css'

const BADGE_SIZE = '11px'

export const badgeAnchor = css({
  position: 'relative',
  display: 'inline-flex',
  flexShrink: 0,
  verticalAlign: 'top',
  lineHeight: 0,
})

export const badgeCorner = css({
  position: 'absolute',
  right: '-4px',
  bottom: '-4px',
  lineHeight: 0,
})

// The ring in the card's background colour makes the badge read as cut out of the avatar
export const badgeDisc = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'width': BADGE_SIZE,
  'height': BADGE_SIZE,
  'overflow': 'hidden',
  'borderRadius': '50%',
  'backgroundColor': 'var(--card-avatar-purple-bg-color)',
  'color': 'var(--card-avatar-purple-fg-color)',
  'boxShadow': '0 0 0 1.5px var(--card-bg-color)',
  '& svg': {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
  },
  '& svg path': {
    strokeWidth: 1.7,
  },
})
