import {css} from '#styled-system/css'

/**
 * The cursor of another user. `--presence-cursor-bg` and `--presence-cursor-fg` are set inline from
 * the user's colour, for the scheme in use.
 */
export const cursorLine = css({
  borderLeft: '1px solid var(--presence-cursor-bg)',
  marginLeft: '-1px',
  position: 'relative',
  wordBreak: 'normal',
  whiteSpace: 'normal',
  mixBlendMode: 'unset',
  pointerEvents: 'none',
})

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

  // Increases the hit area of the cursor dot
  '&:before': {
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
  '&&': {
    position: 'absolute',
    top: '-9px',
    left: '-4.5px',
    transformOrigin: 'left',
    whiteSpace: 'nowrap',
    padding: '3px 6px',
    boxSizing: 'border-box',
    borderRadius: 'var(--sui-radius-4)',
    backgroundColor: 'var(--presence-cursor-bg)',
    zIndex: 1,
    mixBlendMode: 'unset',
    userSelect: 'none',
  },
})

export const userText = css({
  '&&': {
    color: 'var(--presence-cursor-fg)',
    mixBlendMode: 'unset',
  },
})
