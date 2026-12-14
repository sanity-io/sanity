/**
 * The tones the dev studio's surfaces take. `@sanity/ui` 5 has `default`, `neutral`, `positive`,
 * `suggest`, `caution` and `critical`; `primary` and `transparent` only exist as the studio's
 * global `sanity-tone-*` classes, which also set the `--card-*` custom properties for descendants.
 */
export type CardTone =
  | 'default'
  | 'neutral'
  | 'transparent'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

export type UI5Tone = 'default' | 'neutral' | 'suggest' | 'positive' | 'caution' | 'critical'

const UI5_TONES: ReadonlySet<CardTone> = new Set<UI5Tone>([
  'default',
  'neutral',
  'suggest',
  'positive',
  'caution',
  'critical',
])

/** Splits a tone into the `tone` prop of a `@sanity/ui` 5 component or the studio class that paints it */
export function toneProps(tone: CardTone | undefined): {tone?: UI5Tone; className?: string} {
  if (!tone) return {}
  if (UI5_TONES.has(tone)) return {tone: tone as UI5Tone}
  return {className: `sanity-tone-${tone}`}
}

/** The studio class that paints a surface in a tone, with the `--card-*` properties for descendants */
export function toneClassName(tone: CardTone = 'default'): string {
  return `sanity-tone-${tone}`
}

/**
 * The tone of a `@sanity/ui` 5 badge. `default` is v5's neutral badge, and `primary`, which v5
 * lacks, gets the studio's `sanity-badge-primary` class.
 */
export function badgeToneProps(tone: Exclude<CardTone, 'transparent'> | undefined): {
  tone?: Exclude<UI5Tone, 'default'>
  className?: string
} {
  if (!tone || tone === 'default' || tone === 'neutral') return {}
  if (tone === 'primary') return {className: 'sanity-badge-primary'}
  return {tone}
}
