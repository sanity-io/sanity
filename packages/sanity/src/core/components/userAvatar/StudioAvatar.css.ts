import {css, keyframes} from '#styled-system/css'

const pulse = keyframes({
  from: {backgroundColor: 'var(--card-skeleton-color-from)'},
  to: {backgroundColor: 'var(--card-skeleton-color-to)'},
})

/**
 * The avatar's own box. The sizes are the v4 avatar's (19, 25, 33 and 49 pixels), the colour of a
 * hue the one `@sanity/ui` 5's avatar paints it in. The presence arrow and status ring draw from
 * `--avatar-bg-color`.
 */
export const root = css({
  'position': 'relative',
  'display': 'block',
  'boxSizing': 'border-box',
  'flexShrink': 0,
  'width': 'var(--avatar-size)',
  'height': 'var(--avatar-size)',
  'borderRadius': '50%',
  'boxShadow': '0 0 0 1px var(--card-bg-color)',
  'userSelect': 'none',
  '&[data-size="0"]': {'--avatar-size': '19px'},
  '&[data-size="1"]': {'--avatar-size': '25px'},
  '&[data-size="2"]': {'--avatar-size': '33px'},
  '&[data-size="3"]': {'--avatar-size': '49px'},
  '&[data-color="gray"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-gray-600), var(--sui-gray-400))',
  },
  '&[data-color="blue"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-blue-600), var(--sui-blue-400))',
  },
  '&[data-color="purple"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-purple-600), var(--sui-purple-400))',
  },
  '&[data-color="magenta"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-magenta-600), var(--sui-magenta-400))',
  },
  '&[data-color="red"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-red-600), var(--sui-red-400))',
  },
  '&[data-color="orange"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-orange-600), var(--sui-orange-400))',
  },
  '&[data-color="yellow"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-yellow-600), var(--sui-yellow-400))',
  },
  '&[data-color="green"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-green-600), var(--sui-green-400))',
  },
  '&[data-color="cyan"]': {
    '--avatar-bg-color': 'light-dark(var(--sui-cyan-600), var(--sui-cyan-400))',
  },
  '&[data-status="inactive"]': {opacity: 0.5},
  '&[data-as="button"]': {
    appearance: 'none',
    margin: 0,
    padding: 0,
    border: 0,
    outline: 'none',
    font: 'inherit',
    color: 'inherit',
    cursor: 'pointer',
    background: 'none',
  },
  '&[data-as="button"]:focus-visible': {
    boxShadow: '0 0 0 1px var(--card-bg-color), 0 0 0 2px var(--card-focus-ring-color)',
  },
})

/** `@sanity/ui` 5's avatar, sized to the root. */
export const image = css({
  '&&&': {
    width: '100%',
    height: '100%',
    // `@sanity/ui` 5 has no `blue` avatar, which the user colours include
    backgroundColor: 'var(--avatar-bg-color)',
  },
  '& img': {
    objectFit: 'contain',
  },
})

/** The initials, on the avatar's hue. `@sanity/ui` 5's avatar only shows one letter of a name. */
export const initials = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'width': '100%',
  'height': '100%',
  'borderRadius': '50%',
  'backgroundColor': 'var(--avatar-bg-color)',
  '& [data-ui="Text"]': {
    color: 'light-dark(var(--sui-white), var(--sui-black))',
  },
})

/** The ring that outlines the avatar's image in its hue, dashed while the user is editing. */
export const ring = css({
  'position': 'absolute',
  'top': 0,
  'left': 0,
  'width': '100%',
  'height': '100%',
  'borderRadius': '50%',
  'pointerEvents': 'none',
  '& circle[data-ring]': {
    stroke: 'var(--avatar-bg-color)',
    strokeWidth: '2px',
  },
  '& circle[data-inner]': {
    stroke: 'var(--card-bg-color)',
    strokeWidth: '4px',
  },
  '&[data-status="editing"] circle[data-ring]': {
    strokeDasharray: '2 4',
    strokeLinecap: 'round',
  },
})

/**
 * The arrow that points at the avatar from above or below, as in a presence list. It rotates in
 * from the inside of the avatar when `data-arrow-position` changes.
 */
export const arrow = css({
  'position': 'absolute',
  'top': 0,
  'right': 0,
  'bottom': 0,
  'left': 0,
  'zIndex': 0,
  'boxSizing': 'border-box',
  'opacity': 0,
  'transform': 'rotate(-90deg) translate3d(0, 6px, 0)',
  'transition': 'all 0.2s linear',
  '& > svg': {
    position: 'absolute',
    top: '-5px',
    left: '50%',
    width: '11px',
    height: '7px',
    transform: 'translateX(-6px)',
    display: 'block',
  },
  '& path': {
    fill: 'var(--avatar-bg-color)',
  },
  '[data-arrow-position="top"] > &': {
    opacity: 1,
    transform: 'rotate(0)',
  },
  '[data-arrow-position="bottom"] > &': {
    opacity: 1,
    transform: 'rotate(-180deg)',
  },
  '[data-arrow-position="inside"] > &': {
    opacity: 0,
    transform: 'rotate(-90deg) translate3d(0, 6px, 0)',
  },
})

/** A loading placeholder in the shape of an avatar. */
export const skeleton = css({
  'boxSizing': 'border-box',
  'flexShrink': 0,
  'width': 'var(--avatar-size)',
  'height': 'var(--avatar-size)',
  'borderRadius': '50%',
  'backgroundColor': 'var(--card-skeleton-color-from)',
  '&[data-size="0"]': {'--avatar-size': '19px'},
  '&[data-size="1"]': {'--avatar-size': '25px'},
  '&[data-size="2"]': {'--avatar-size': '33px'},
  '&[data-size="3"]': {'--avatar-size': '49px'},
  '&[data-animated]': {
    animation: `${pulse} 1.5s ease-in-out infinite alternate`,
  },
})
