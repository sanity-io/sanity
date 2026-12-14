import {css} from '#styled-system/css'

/** The badge on the corner of an event's avatar that shows what the event did. */
export const iconBox = css({
  '--icon-box-fg': 'light-dark(var(--sui-white), var(--sui-black))',
  '&[data-color="gray"]': {
    '--icon-box-bg': 'light-dark(var(--sui-gray-600), var(--sui-gray-400))',
  },
  '&[data-color="blue"]': {
    '--icon-box-bg': 'light-dark(var(--sui-blue-600), var(--sui-blue-400))',
  },
  '&[data-color="purple"]': {
    '--icon-box-bg': 'light-dark(var(--sui-purple-600), var(--sui-purple-400))',
  },
  '&[data-color="magenta"]': {
    '--icon-box-bg': 'light-dark(var(--sui-magenta-600), var(--sui-magenta-400))',
  },
  '&[data-color="red"]': {
    '--icon-box-bg': 'light-dark(var(--sui-red-600), var(--sui-red-400))',
  },
  '&[data-color="orange"]': {
    '--icon-box-bg': 'light-dark(var(--sui-orange-600), var(--sui-orange-400))',
  },
  '&[data-color="yellow"]': {
    '--icon-box-bg': 'light-dark(var(--sui-yellow-600), var(--sui-yellow-400))',
  },
  '&[data-color="green"]': {
    '--icon-box-bg': 'light-dark(var(--sui-green-600), var(--sui-green-400))',
  },
  '&[data-color="cyan"]': {
    '--icon-box-bg': 'light-dark(var(--sui-cyan-600), var(--sui-cyan-400))',
  },
  '&&': {
    position: 'absolute',
    width: 'var(--sanity-size-avatar-0)',
    height: 'var(--sanity-size-avatar-0)',
    right: '-3px',
    bottom: '-3px',
    borderRadius: '50%',
    backgroundColor: 'var(--icon-box-bg)',
    boxShadow: '0 0 0 1px var(--card-bg-color)',
  },
  '& svg': {
    '--sui-icon-color': 'var(--icon-box-fg)',
  },
})

export const nameSkeleton = css({
  '&&': {
    width: '6ch',
    height: '15px',
  },
})
