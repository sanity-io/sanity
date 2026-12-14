/**
 * The tones v4 cards and badges took. `@sanity/ui` 5 keeps `default`, `neutral`, `positive`,
 * `suggest`, `caution` and `critical`. `primary` and `transparent` exist only as the studio's
 * `sanity-tone-*` classes, which every studio ships (Radar is a studio).
 */
export type SurfaceTone =
  | 'default'
  | 'neutral'
  | 'transparent'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

/** The tones `@sanity/ui` 5's `Box` accepts. */
type BoxTone = 'default' | 'neutral' | 'suggest' | 'positive' | 'caution' | 'critical'

/** The tones `@sanity/ui` 5's `Badge` accepts. */
type BadgeToneValue = Exclude<BoxTone, 'default'>

const BOX_TONES: ReadonlySet<string> = new Set<BoxTone>([
  'default',
  'neutral',
  'suggest',
  'positive',
  'caution',
  'critical',
])

function isBoxTone(tone: SurfaceTone): tone is BoxTone {
  return BOX_TONES.has(tone)
}

/** Splits a v4 card tone into `Box` props: the `tone` prop, or the studio class that paints it. */
export function surfaceTone(tone: SurfaceTone | undefined): {tone?: BoxTone; className?: string} {
  if (!tone) return {}
  if (isBoxTone(tone)) return {tone}
  return {className: `sanity-tone-${tone}`}
}

/** Maps a v4 badge tone onto `Badge` props. `default` is the neutral badge. */
export function badgeTone(tone: SurfaceTone | undefined): {
  tone?: BadgeToneValue
  className?: string
} {
  if (!tone || tone === 'default' || tone === 'neutral' || tone === 'transparent') return {}
  if (tone === 'primary') return {className: 'sanity-badge-primary'}
  return {tone}
}
