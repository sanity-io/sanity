/**
 * The tones a surface or a badge takes. `@sanity/ui` 5 has `default`, `neutral`, `positive`,
 * `suggest`, `caution` and `critical`; `primary` and `transparent` exist only as the studio's
 * `sanity-tone-*` classes, which paint a surface like the `@sanity/ui` 4 card did.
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

export type BadgeTone = Exclude<CardTone, 'transparent'>

type UI5Tone = 'default' | 'neutral' | 'suggest' | 'positive' | 'caution' | 'critical'

/** Splits a tone into the `tone` prop of a `@sanity/ui` 5 surface, or the studio class that paints it */
export function toneProps(tone: CardTone | undefined): {tone?: UI5Tone; className?: string} {
  if (!tone) return {}
  if (tone === 'primary' || tone === 'transparent') return {className: `sanity-tone-${tone}`}
  return {tone}
}

/** Maps a tone onto a `@sanity/ui` 5 `Badge`: its neutral badge for `default`, the studio's primary badge class for `primary` */
export function badgeToneProps(tone: BadgeTone | undefined): {
  tone?: Exclude<UI5Tone, 'default'>
  className?: string
} {
  if (!tone || tone === 'default' || tone === 'neutral') return {}
  if (tone === 'primary') return {className: 'sanity-badge-primary'}
  return {tone}
}
