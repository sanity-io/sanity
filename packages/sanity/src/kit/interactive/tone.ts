import {
  bleedDisabled,
  bleedHighlighted,
  bleedItem,
  bleedMuted,
  bleedSelected,
  surfaceTone,
} from '../primitives/tones.styles'
import {type CardTone} from '../primitives/types'

export type {CardTone}

/** @public */
export type SelectableTone = 'default' | 'primary' | 'suggest' | 'positive' | 'caution' | 'critical'

type SurfaceTone = keyof typeof surfaceTone

function toSurfaceTone(tone: CardTone): SurfaceTone {
  return tone === 'neutral' || tone === 'inherit' ? 'default' : tone
}

/** The background, text colour and `--card-*` vars of a card tone, for a popup that is a surface. */
export function surfaceToneStyle(tone: CardTone = 'default') {
  return surfaceTone[toSurfaceTone(tone)]
}

/**
 * The colours of a list item (menu item, tab): transparent at rest and tinted on hover and press, in
 * the item's tone, from the theme's `bleed` tokens.
 */
export function bleedItemStyle(tone: SelectableTone = 'default') {
  return bleedItem[tone]
}

/** The muted text colours of a list item, in its tone. Apply it after `bleedItemStyle`. */
export function bleedMutedStyle(tone: SelectableTone = 'default') {
  return bleedMuted[tone]
}

/** The colours of a list item that is selected or pressed, in its tone. */
export function bleedSelectedStyle(tone: SelectableTone = 'default') {
  return bleedSelected[tone]
}

/** The colours of a list item the keyboard or pointer is on, in its tone. */
export function bleedHighlightedStyle(tone: SelectableTone = 'default') {
  return bleedHighlighted[tone]
}

/** The colours of a disabled list item, in its tone. */
export function bleedDisabledStyle(tone: SelectableTone = 'default') {
  return bleedDisabled[tone]
}
