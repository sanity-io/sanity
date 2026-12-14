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

/**
 * The class that paints a surface in a tone, including the v4 `--card-*` custom properties for
 * descendants that read them. Pair `muted` with it for v4's `<Card muted>`.
 *
 * @internal
 */
export function toneClassName(tone: CardTone = 'default', {muted}: {muted?: boolean} = {}): string {
  return muted ? `sanity-tone-${tone} sanity-tone-muted` : `sanity-tone-${tone}`
}
