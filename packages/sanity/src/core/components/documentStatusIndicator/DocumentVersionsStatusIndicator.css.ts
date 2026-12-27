import {css} from '#styled-system/css'

const ICON_SLOT_WIDTH = 15

export const iconSlotRoot = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'width': `${ICON_SLOT_WIDTH}px`,
  'flexShrink': 0,
  "&[data-status='published']": {
    '--card-icon-color': 'var(--card-badge-positive-dot-color)',
  },
  "&[data-status='draft']": {
    '--card-icon-color': 'var(--card-badge-caution-dot-color)',
  },
  "&[data-status='variant']": {
    '--card-icon-color': 'var(--card-badge-suggest-dot-color)',
  },
  "&[data-status='published'] svg": {
    '--sui-icon-color': 'var(--card-badge-positive-dot-color)',
  },
  "&[data-status='draft'] svg": {
    '--sui-icon-color': 'var(--card-badge-caution-dot-color)',
  },
  "&[data-status='variant'] svg": {
    '--sui-icon-color': 'var(--card-badge-suggest-dot-color)',
  },
  '& svg': {
    flexShrink: 0,
  },
})

/**
 * The cluster when a variant is selected: room for three slots, packed to the right. Every row ends
 * with the filled or outline diamond, so the diamond sits at one x down a list and the status marks
 * sit directly before it.
 */
export const variantClusterRoot = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  width: `${ICON_SLOT_WIDTH * 3}px`,
  flexShrink: 0,
})
