import {clsx} from 'clsx'
import {type ReactNode, use} from 'react'

import {KitThemeContext} from '../../_singletons/context/KitThemeContext'
import {root} from './KitProvider.css'
import {DEFAULT_KIT_THEME, getKitTheme} from './kitTheme'
import {schemeVars, scheme as schemeClass, tone as toneClass} from './tones.css'
import {type KitScheme, type KitTone} from './types'

/** @internal */
export interface KitProviderProps {
  children?: ReactNode
  /** Defaults to the scheme of the `KitProvider` or `Card` above, or `light` */
  scheme?: KitScheme
  /** Defaults to the tone of the `KitProvider` or `Card` above, or `default` */
  tone?: KitTone
}

/**
 * Sets the colour scheme of the Studio UI kit for everything below it: `data-scheme` and
 * `color-scheme`, the `--card-*` variables of the tone, and the base text styles. Takes the place
 * of `ThemeProvider` for the studio.
 * @internal
 */
export function KitProvider(props: KitProviderProps) {
  const {children} = props
  const parent = use(KitThemeContext) ?? DEFAULT_KIT_THEME
  const scheme = props.scheme ?? parent.scheme
  const tone = props.tone ?? parent.tone

  return (
    <KitThemeContext.Provider value={getKitTheme(scheme, tone)}>
      <div
        data-ui="KitProvider"
        data-scheme={scheme}
        data-tone={tone}
        className={clsx(root, toneClass[tone], schemeVars, schemeClass[scheme])}
      >
        {children}
      </div>
    </KitThemeContext.Provider>
  )
}
