// oxlint-disable-next-line no-restricted-imports -- the gap kit lives under core/astryx and cannot add to `_singletons`; the card tone context is only read by the kit
import {createContext, use} from 'react'

/**
 * The tone of a `StudioCard`. `neutral` renders like `default`. `inherit` keeps the colours of the
 * nearest ancestor card.
 *
 * @internal
 */
export type StudioCardTone =
  | 'default'
  | 'transparent'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'
  | 'neutral'
  | 'inherit'

/** @internal */
export type StudioCardScheme = 'light' | 'dark'

/** @internal */
export type StudioCardResolvedTone = Exclude<StudioCardTone, 'inherit'>

/** The tones that have their own set of surface colours. */
export type SurfaceTone =
  | 'default'
  | 'transparent'
  | 'primary'
  | 'positive'
  | 'caution'
  | 'critical'
  | 'suggest'

/** The tones that have their own set of selectable colours. */
export type SelectableTone = Exclude<SurfaceTone, 'transparent'>

/** @internal */
export interface StudioCardToneContextValue {
  /** The tone of the nearest ancestor `StudioCard`, `default` outside one. */
  tone: StudioCardResolvedTone
  /** The colour scheme a `StudioCard` forced for its subtree, `undefined` when none did. */
  scheme: StudioCardScheme | undefined
}

const DEFAULT_VALUE: StudioCardToneContextValue = {tone: 'default', scheme: undefined}

/** @internal */
export const StudioCardToneContext = createContext<StudioCardToneContextValue>(DEFAULT_VALUE)

/**
 * Reads the tone and the forced colour scheme of the nearest `StudioCard`. Replaces v4's
 * `useRootTheme().tone` and `.scheme`.
 *
 * @internal
 */
export function useStudioCardTone(): StudioCardToneContextValue {
  return use(StudioCardToneContext)
}

/** Resolves `inherit` against the ancestor tone. */
export function resolveTone(
  tone: StudioCardTone,
  inheritedTone: StudioCardResolvedTone,
): StudioCardResolvedTone {
  return tone === 'inherit' ? inheritedTone : tone
}

/** The surface tone whose colours a tone uses. `neutral` renders like `default`. */
export function getSurfaceTone(tone: StudioCardResolvedTone): SurfaceTone {
  return tone === 'neutral' ? 'default' : tone
}

/** The selectable tone whose colours a tone uses: `transparent` and `neutral` use `default`. */
export function getSelectableTone(tone: StudioCardResolvedTone): SelectableTone {
  return tone === 'neutral' || tone === 'transparent' ? 'default' : tone
}

/** The groups of custom properties a card declares, from weakest to strongest. */
export type ColorLayerGroup = 'surface' | 'selectable' | 'pressed' | 'selected' | 'disabled'

/** One set of `--card-*` custom properties a card declares. */
export interface ColorLayer {
  group: ColorLayerGroup
  tone: SurfaceTone
}

/** What decides which colours a card declares. */
export interface ColorLayerInput {
  /** The tone as passed to the card, before `inherit` is resolved. */
  tone: StudioCardTone
  /** The tone `inherit` resolves to. */
  resolvedTone: StudioCardResolvedTone
  /** The card renders an interactive element (`button`, `a` or a component). */
  interactive: boolean
  selected: boolean
  pressed: boolean
  disabled: boolean
}

/**
 * The sets of colours a card declares, weakest first, so later ones win:
 *
 * - `surface`: the tone's surface colours. Skipped for `inherit`, which keeps the ancestor's.
 * - `selectable`: enabled, hovered and pressed colours, only while the card is interactive.
 * - `pressed`, `selected`, `disabled`: fixed colours that replace the hover logic.
 *
 * `selected`, `pressed` and `disabled` use the selectable tokens even when the card is not
 * interactive.
 */
export function getColorLayers(input: ColorLayerInput): ColorLayer[] {
  const layers: ColorLayer[] = []
  const surfaceTone = getSurfaceTone(input.resolvedTone)
  const selectableTone = getSelectableTone(input.resolvedTone)
  if (input.tone !== 'inherit') layers.push({group: 'surface', tone: surfaceTone})
  if (input.interactive) layers.push({group: 'selectable', tone: selectableTone})
  if (input.pressed) layers.push({group: 'pressed', tone: selectableTone})
  if (input.selected) layers.push({group: 'selected', tone: selectableTone})
  if (input.disabled) layers.push({group: 'disabled', tone: selectableTone})
  return layers
}

/** The element types that make a card interactive: `button`, `a` or any component. */
export function isInteractiveElement(as: unknown): boolean {
  return as === 'button' || as === 'a' || (as !== undefined && typeof as !== 'string')
}
