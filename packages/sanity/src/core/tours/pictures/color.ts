/**
 * The colours of the guide pictures, as Studio card tokens, so a picture follows the card it sits
 * on in light and dark. The drawings come from the imagery kit and the empty-states work (see
 * SOURCES.md); each of their colours maps to one of these. No hard-coded colours.
 *
 * - Neutral shapes use the card's own colours.
 * - Marks use the badge icon colours: suggest (purple) for a variant, positive (green) for
 *   published, caution for a draft, critical for a removed line, primary (blue) for open or
 *   selected.
 *
 * @internal
 */
export const color = {
  bg: 'var(--card-bg-color)',
  fg: 'var(--card-fg-color)',
  border: 'var(--card-border-color)',
  mutedBg: 'var(--card-muted-bg-color)',
  mutedFg: 'var(--card-muted-fg-color)',
  variant: 'var(--card-badge-suggest-icon-color)',
  published: 'var(--card-badge-positive-icon-color)',
  draft: 'var(--card-badge-caution-icon-color)',
  removed: 'var(--card-badge-critical-icon-color)',
  selected: 'var(--card-badge-primary-icon-color)',
} as const
