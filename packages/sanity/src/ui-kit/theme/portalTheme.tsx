import {clsx} from 'clsx'
import {type ReactNode, use, useMemo} from 'react'
import {KitThemeContext} from 'sanity/_singletons'

import {DEFAULT_KIT_THEME, getKitTheme} from './kitTheme'
import {schemeVars, scheme as schemeClass, tone as toneClass} from './tones.css'
import {type KitScheme, type KitTheme, type KitTone} from './types'

/**
 * The tone of a popup: one of the card tones, or `inherit` for the tone of the `Card` or
 * `KitProvider` the popup is declared in.
 * @public
 */
export type PopupTone = 'inherit' | KitTone

/**
 * What a popup that renders in a portal sets on its own element to carry the theme of where it
 * was declared into the portal, which is outside the DOM subtree of that `Card`.
 * @internal
 */
export interface PortalTheme {
  /**
   * The `--card-*` variables of the tone (`tone.css.ts`) and of the scheme (focus ring, shadows,
   * badges, avatars), and the `color-scheme`: the whole contract of a `Card`. A custom property
   * that references another is resolved where it is declared, so they cannot come from the
   * element the popup portals into.
   */
  className: string
  /**
   * `data-scheme` and `data-tone`. The Sanity theme declares its semantic tokens on
   * `[data-scheme]`, so a portal element outside every `KitProvider` has none without it.
   */
  attributes: {'data-scheme': KitScheme; 'data-tone': KitTone}
  /** What `useKitTheme()` returns below the popup: give it to `PortalThemeProvider` */
  theme: KitTheme
}

/**
 * The theme boundary of a popup: its resolved scheme and tone. They default to the ones of the
 * nearest `Card` or `KitProvider` where the popup is declared (React context crosses a portal),
 * and `tone="inherit"` means the same as no tone.
 * @internal
 */
export function usePortalTheme(tone?: PopupTone, scheme?: KitScheme): PortalTheme {
  const parent = use(KitThemeContext) ?? DEFAULT_KIT_THEME
  const resolvedTone: KitTone = tone && tone !== 'inherit' ? tone : parent.tone
  const resolvedScheme: KitScheme = scheme ?? parent.scheme

  return useMemo(
    () => ({
      className: clsx(toneClass[resolvedTone], schemeVars, schemeClass[resolvedScheme]),
      attributes: {'data-scheme': resolvedScheme, 'data-tone': resolvedTone},
      theme: getKitTheme(resolvedScheme, resolvedTone),
    }),
    [resolvedScheme, resolvedTone],
  )
}

/**
 * Tells what is below a popup its scheme and tone, for the `Card`s, `useKitTheme()` and popups it
 * has: a `Card` of the same scheme and tone then declares nothing again.
 * @internal
 */
export function PortalThemeProvider(props: {children: ReactNode; theme: KitTheme}) {
  return <KitThemeContext value={props.theme}>{props.children}</KitThemeContext>
}
