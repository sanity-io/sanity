import {css} from '#styled-system/css'

/**
 * Centers draft/published status glyphs beside the origin label. Draft and published slots set
 * `--sui-icon-color` on the svg (ui5 `Icon` shadows an ancestor value) and `--card-icon-color` on the
 * root, same tokens as `DocumentVersionsStatusIndicator`. Glyphs use ui5 `Icon size={2}`, not v4
 * `Text` descendant icon sizing.
 */
export const iconSlotRoot = css({
  'display': 'flex',
  'alignItems': 'center',
  'justifyContent': 'center',
  'flexShrink': 0,
  'width': '11px',
  'height': '11px',
  '& svg': {
    flexShrink: 0,
  },
  "&[data-status='published']": {
    '--card-icon-color': 'var(--card-badge-positive-dot-color)',
  },
  "&[data-status='draft']": {
    '--card-icon-color': 'var(--card-badge-caution-dot-color)',
  },
  "&[data-status='published'] svg": {
    '--sui-icon-color': 'var(--card-badge-positive-dot-color)',
  },
  "&[data-status='draft'] svg": {
    '--sui-icon-color': 'var(--card-badge-caution-dot-color)',
  },
})
