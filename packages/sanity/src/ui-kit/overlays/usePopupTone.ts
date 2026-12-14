import {useMemo} from 'react'

import {tone as toneClasses} from './tone.css'

/** @public */
export type PopupTone = 'inherit' | keyof typeof toneClasses

function isTone(value: string | null | undefined): value is keyof typeof toneClasses {
  return !!value && value in toneClasses
}

/**
 * The class that sets the `--card-*` variables of a popup. A popup renders in a portal, outside
 * the `Card` it was opened from, so `tone="inherit"` reads the tone from the closest element with
 * a `data-tone` attribute around the popup's reference. Without one, the popup takes the variables
 * of the portal's own ancestors, unless it sets its own `scheme`.
 */
export function usePopupToneClass(
  tone: PopupTone | undefined,
  reference: Element | null,
  scheme?: 'light' | 'dark',
): string | undefined {
  return useMemo(() => {
    if (tone && tone !== 'inherit') return toneClasses[tone]
    const inherited = reference?.closest('[data-tone]')?.getAttribute('data-tone')
    if (isTone(inherited)) return toneClasses[inherited]
    // A custom property that references another is resolved where it is declared, so a popup in
    // another scheme than its surroundings has to declare the variables again
    return scheme ? toneClasses.default : undefined
  }, [reference, scheme, tone])
}
