/**
 * The tones a studio component can take. They are the tones the Sanity theme has tokens for, plus
 * `neutral`, which `@sanity/ui` 4 had as an alias of `default`.
 *
 * @internal
 */
export type StateTone =
  | 'default'
  | 'neutral'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

/** The tones the theme has colour tokens for. `neutral` has none and takes the `default` ones. */
export type ThemeTone = Exclude<StateTone, 'neutral'>

/** @internal */
export function themeTone(tone: StateTone): ThemeTone {
  return tone === 'neutral' ? 'default' : tone
}
