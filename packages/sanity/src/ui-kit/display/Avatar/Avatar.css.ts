import {css} from '#styled-system/css'

const FOCUS_RING =
  '0 0 0 {sizes.focus-ring.width} var(--card-bg-color), 0 0 0 calc({sizes.focus-ring.width} * 2) var(--card-focus-ring-color)'

export const root = css({
  'background': 'var(--avatar-bg-color)',
  'borderRadius': 'calc(var(--avatar-size) / 2)',
  'boxShadow': '0 0 0 {sizes.size.border-width} var(--card-bg-color)',
  'boxSizing': 'border-box',
  'height': 'var(--avatar-size)',
  'position': 'relative',
  'userSelect': 'none',
  'width': 'var(--avatar-size)',
  '&[data-as="button"]': {
    'appearance': 'none',
    'border': 0,
    'color': 'inherit',
    'font': 'inherit',
    'margin': 0,
    'outline': 'none',
    'padding': 0,
    '&:focus-visible': {boxShadow: FOCUS_RING},
  },
  '&[data-status="inactive"]': {opacity: 0.5},
})

/** `--avatar-bg-color` and `--avatar-fg-color` per color key: the palette hue, set by the Card */
export const color = {
  gray: css({
    '--avatar-bg-color': 'var(--card-avatar-gray-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-gray-fg-color)',
  }),
  blue: css({
    '--avatar-bg-color': 'var(--card-avatar-blue-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-blue-fg-color)',
  }),
  purple: css({
    '--avatar-bg-color': 'var(--card-avatar-purple-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-purple-fg-color)',
  }),
  magenta: css({
    '--avatar-bg-color': 'var(--card-avatar-magenta-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-magenta-fg-color)',
  }),
  red: css({
    '--avatar-bg-color': 'var(--card-avatar-red-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-red-fg-color)',
  }),
  orange: css({
    '--avatar-bg-color': 'var(--card-avatar-orange-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-orange-fg-color)',
  }),
  yellow: css({
    '--avatar-bg-color': 'var(--card-avatar-yellow-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-yellow-fg-color)',
  }),
  green: css({
    '--avatar-bg-color': 'var(--card-avatar-green-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-green-fg-color)',
  }),
  cyan: css({
    '--avatar-bg-color': 'var(--card-avatar-cyan-bg-color)',
    '--avatar-fg-color': 'var(--card-avatar-cyan-fg-color)',
  }),
}

/** The arrow that points at the avatar, turned by `data-arrow-position` of the root */
export const arrow = css({
  'boxSizing': 'border-box',
  'inset': 0,
  'opacity': 0,
  'position': 'absolute',
  'transform': 'rotate(-90deg) translate3d(0, 6px, 0)',
  'transition': 'all 0.2s linear',
  'zIndex': 0,
  '& > svg': {
    display: 'block',
    height: '7px',
    left: '50%',
    position: 'absolute',
    top: '-5px',
    transform: 'translateX(-6px)',
    width: '11px',
  },
  '& path': {fill: 'var(--avatar-bg-color)'},
  '[data-arrow-position="bottom"] > &': {
    opacity: 1,
    transform: 'rotate(-180deg)',
  },
  '[data-arrow-position="top"] > &': {
    opacity: 1,
    transform: 'rotate(0)',
  },
})

export const image = css({
  borderRadius: '50%',
  display: 'block',
  height: 'var(--avatar-size)',
  objectFit: 'contain',
  position: 'relative',
  width: 'var(--avatar-size)',
})

/** The ring over the image; it is dashed while `data-status="editing"` */
export const stroke = css({
  borderRadius: '50%',
  height: 'var(--avatar-size)',
  left: 0,
  pointerEvents: 'none',
  position: 'absolute',
  top: 0,
  width: 'var(--avatar-size)',
})

export const strokeInner = css({
  stroke: 'var(--card-bg-color)',
  strokeWidth: '4px',
})

export const strokeOuter = css({
  'stroke': 'var(--avatar-bg-color)',
  'strokeWidth': '2px',
  '[data-status="editing"] &': {
    strokeDasharray: '2 4',
    strokeLinecap: 'round',
  },
})

export const initials = css({
  alignItems: 'center',
  borderRadius: '50%',
  color: 'var(--avatar-fg-color)',
  display: 'flex',
  height: '100%',
  justifyContent: 'center',
  textAlign: 'center',
  textTransform: 'uppercase',
  transition: 'all 0.2s linear',
  width: '100%',
})
