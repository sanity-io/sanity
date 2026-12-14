import {css} from '#styled-system/css'

export const cursorLine = css({
  borderLeft: '1px solid transparent',
  borderColor: 'var(--presence-cursor-bg)',
  marginLeft: '-1px',
  position: 'relative',
  wordBreak: 'normal',
  whiteSpace: 'normal',
  mixBlendMode: 'unset',
  pointerEvents: 'none',
})

/* The dot is 6px, its hit area 12px by 18px */
export const cursorDot = css({
  'backgroundColor': 'var(--presence-cursor-bg)',
  'borderRadius': '50%',
  'width': '6px',
  'height': '6px',
  'position': 'absolute',
  'top': '-5px',
  'left': '-0.5px',
  'transform': 'translateX(-50%)',
  'mixBlendMode': 'unset',
  'zIndex': 0,
  'pointerEvents': 'all',

  // Increase the hit area of the cursor dot
  '&::before': {
    content: '""',
    position: 'absolute',
    top: '-3px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '12px',
    height: '18px',
    opacity: 0.5,
  },
})

export const userBox = css({
  position: 'absolute',
  top: '-9px',
  left: '-4.5px',
  transformOrigin: 'left',
  whiteSpace: 'nowrap',
  padding: '3px 6px',
  boxSizing: 'border-box',
  borderRadius: '{radii.4}',
  backgroundColor: 'var(--presence-cursor-bg)',
  zIndex: 1,
  mixBlendMode: 'unset',
  userSelect: 'none',
})

/* Doubled: the kit text sets its own colour */
export const userText = css({
  '&&': {
    color: 'var(--presence-cursor-fg)',
  },
  'mixBlendMode': 'unset',
})
