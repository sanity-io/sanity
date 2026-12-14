import {type CardTone, type ColorScheme, type StateTone} from './types'

/** What `useRootTheme()` reads: the scheme and tone the studio root was rendered with. */
export interface KitRootValue {
  version: 0
  /** The scheme the root renders: its `scheme`, or `light` when it follows the system */
  scheme: ColorScheme
  /** The `scheme` the root was given, `undefined` when it follows the system */
  ownScheme?: ColorScheme
  tone: CardTone
}

/** Tones that only differ from `default` in the card, not in a button or a selectable state. */
export function toStateTone(tone: CardTone | StateTone, inherited: StateTone): StateTone {
  if (tone === 'inherit') return inherited
  if (tone === 'transparent') return 'default'
  return tone
}

/** What a `Tab` reports to its `TabList`: it is `selected`, wherever in the list's tree it renders. */
export interface TabSelectionValue {
  /** Marks the tab `id` as selected until the returned function is called. */
  select: (id: string) => () => void
}
