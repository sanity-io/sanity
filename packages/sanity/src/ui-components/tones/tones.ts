/**
 * The tones `@sanity/ui` v4 surfaces took. `@sanity/ui` 5 keeps `default`, `neutral`, `positive`,
 * `suggest`, `caution` and `critical`; `primary` and `transparent` exist only as the studio's
 * `sanity-tone-*` classes (see `cardVars.ts`).
 *
 * @internal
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

/**
 * The tones v4 badges, buttons and selectable rows took.
 *
 * @internal
 */
export type StateTone = Exclude<CardTone, 'transparent'>

/** @internal */
export type BadgeTone = StateTone

/** @internal */
export type ButtonTone = StateTone

/** @internal */
export type SelectableTone = StateTone

/** The tones `@sanity/ui` 5's `Box`, `Card` and `Text` accept. @internal */
export type UI5Tone = 'default' | 'neutral' | 'suggest' | 'positive' | 'caution' | 'critical'

const UI5_TONES: ReadonlySet<CardTone> = new Set<UI5Tone>([
  'default',
  'neutral',
  'suggest',
  'positive',
  'caution',
  'critical',
])

/**
 * Splits a v4 tone into what a `@sanity/ui` 5 component takes: the `tone` prop when v5 has the
 * tone, or the studio class that paints it when v5 does not (`primary`, `transparent`).
 *
 * @example
 * ```tsx
 * <Box {...toneProps('primary')} padding={3} radius={2} />
 * ```
 *
 * @internal
 */
export function toneProps(tone: CardTone | undefined): {tone?: UI5Tone; className?: string} {
  if (!tone) return {}
  if (UI5_TONES.has(tone)) return {tone: tone as UI5Tone}
  return {className: `sanity-tone-${tone}`}
}

/** The tones `@sanity/ui` 5's `Badge`, `Text` and `Icon` accept: v5 tones without `default`. @internal */
export type UI5ContentTone = Exclude<UI5Tone, 'default'>

/**
 * Maps a v4 badge tone onto `@sanity/ui` 5's `Badge`. `default` becomes v5's default (neutral)
 * badge, and `primary`, which v5 lacks, gets the `sanity-badge-primary` class that points the
 * badge's own variables at the theme's primary badge colours.
 *
 * @example
 * ```tsx
 * <Badge {...badgeToneProps(tone)} text={label} />
 * ```
 *
 * @internal
 */
export function badgeToneProps(tone: BadgeTone | undefined): {
  tone?: UI5ContentTone
  className?: string
} {
  if (!tone || tone === 'default' || tone === 'neutral') return {}
  if (tone === 'primary') return {className: 'sanity-badge-primary'}
  return {tone}
}

/**
 * The class that paints a surface in a tone, including the v4 `--card-*` custom properties for
 * descendants that read them. Pair `muted` with it for v4's `<Card muted>`.
 *
 * @internal
 */
export function toneClassName(tone: CardTone = 'default', {muted}: {muted?: boolean} = {}): string {
  return muted ? `sanity-tone-${tone} sanity-tone-muted` : `sanity-tone-${tone}`
}
