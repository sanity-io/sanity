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
 * a `data-tone` attribute around the popup's reference, and falls back to the default tone.
 *
 * The popup always declares the variables itself: a custom property that references another is
 * resolved where it is declared, so a popup in another scheme than the element it portals into
 * could not take them from there.
 */
export function usePopupToneClass(tone: PopupTone | undefined, reference: Element | null): string {
  return useMemo(() => {
    if (tone && tone !== 'inherit') return toneClasses[tone]
    const inherited = reference?.closest('[data-tone]')?.getAttribute('data-tone')
    return isTone(inherited) ? toneClasses[inherited] : toneClasses.default
  }, [reference, tone])
}
