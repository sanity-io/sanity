// oxlint-disable-next-line no-restricted-imports -- the kit's contexts are read only by the kit, which is one bundle, so they need no `_singletons` entry
import {createContext} from 'react'

import {type CardTone, type ColorScheme, type StateTone} from './types'

/** What `useRootTheme()` reads: the scheme and tone the studio root was rendered with. */
export interface KitRootValue {
  version: 0
  scheme: ColorScheme
  tone: CardTone
}

export const KitRootContext = createContext<KitRootValue>({
  version: 0,
  scheme: 'light',
  tone: 'default',
})

/** The tone of the nearest `Card`, which a `Card` with `tone="inherit"` takes its states from. */
export const CardToneContext = createContext<StateTone>('default')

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

export const TabSelectionContext = createContext<TabSelectionValue | null>(null)
