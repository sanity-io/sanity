import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/** @public */
export type CardTone =
  | 'default'
  | 'transparent'
  | 'primary'
  | 'suggest'
  | 'positive'
  | 'caution'
  | 'critical'

/** @public */
export type SelectableTone = 'default' | 'primary' | 'suggest' | 'positive' | 'caution' | 'critical'

interface SurfaceColors {
  bg: string
  border: string
  fg: string
  icon: string
  link: string
  mutedFg: string
}

const SURFACES: Record<CardTone, SurfaceColors> = {
  default: {
    bg: semantic['--sanity-color-surface-default-bg'],
    border: semantic['--sanity-color-surface-default-border'],
    fg: semantic['--sanity-color-surface-default-fg'],
    icon: semantic['--sanity-color-surface-default-icon'],
    link: semantic['--sanity-color-surface-default-link'],
    mutedFg: semantic['--sanity-color-surface-default-muted-fg'],
  },
  transparent: {
    bg: semantic['--sanity-color-surface-transparent-bg'],
    border: semantic['--sanity-color-surface-transparent-border'],
    fg: semantic['--sanity-color-surface-transparent-fg'],
    icon: semantic['--sanity-color-surface-transparent-icon'],
    link: semantic['--sanity-color-surface-transparent-link'],
    mutedFg: semantic['--sanity-color-surface-transparent-muted-fg'],
  },
  primary: {
    bg: semantic['--sanity-color-surface-primary-bg'],
    border: semantic['--sanity-color-surface-primary-border'],
    fg: semantic['--sanity-color-surface-primary-fg'],
    icon: semantic['--sanity-color-surface-primary-icon'],
    link: semantic['--sanity-color-surface-primary-link'],
    mutedFg: semantic['--sanity-color-surface-primary-muted-fg'],
  },
  suggest: {
    bg: semantic['--sanity-color-surface-suggest-bg'],
    border: semantic['--sanity-color-surface-suggest-border'],
    fg: semantic['--sanity-color-surface-suggest-fg'],
    icon: semantic['--sanity-color-surface-suggest-icon'],
    link: semantic['--sanity-color-surface-suggest-link'],
    mutedFg: semantic['--sanity-color-surface-suggest-muted-fg'],
  },
  positive: {
    bg: semantic['--sanity-color-surface-positive-bg'],
    border: semantic['--sanity-color-surface-positive-border'],
    fg: semantic['--sanity-color-surface-positive-fg'],
    icon: semantic['--sanity-color-surface-positive-icon'],
    link: semantic['--sanity-color-surface-positive-link'],
    mutedFg: semantic['--sanity-color-surface-positive-muted-fg'],
  },
  caution: {
    bg: semantic['--sanity-color-surface-caution-bg'],
    border: semantic['--sanity-color-surface-caution-border'],
    fg: semantic['--sanity-color-surface-caution-fg'],
    icon: semantic['--sanity-color-surface-caution-icon'],
    link: semantic['--sanity-color-surface-caution-link'],
    mutedFg: semantic['--sanity-color-surface-caution-muted-fg'],
  },
  critical: {
    bg: semantic['--sanity-color-surface-critical-bg'],
    border: semantic['--sanity-color-surface-critical-border'],
    fg: semantic['--sanity-color-surface-critical-fg'],
    icon: semantic['--sanity-color-surface-critical-icon'],
    link: semantic['--sanity-color-surface-critical-link'],
    mutedFg: semantic['--sanity-color-surface-critical-muted-fg'],
  },
}

const surface = stylex.create({
  tone: (bg: string, fg: string, mutedFg: string, border: string, icon: string, link: string) => ({
    '--card-bg-color': bg,
    '--card-border-color': border,
    '--card-fg-color': fg,
    '--card-icon-color': icon,
    '--card-link-color': link,
    '--card-muted-fg-color': mutedFg,
    'backgroundColor': bg,
    'color': fg,
  }),
})

/** The background, text colour and `--card-*` vars of a card tone, for a popup that is a surface. */
export function surfaceToneStyle(tone: CardTone = 'default') {
  const {bg, border, fg, icon, link, mutedFg} = SURFACES[tone]
  return surface.tone(bg, fg, mutedFg, border, icon, link)
}

interface BleedColors {
  bg: string
  border: string
  fg: string
  icon: string
  mutedFg: string
}

type BleedState = 'enabled' | 'hovered' | 'pressed' | 'selected' | 'disabled'

const SEMANTIC_VARS = semantic as unknown as Record<string, string>

function bleed(tone: SelectableTone, state: BleedState): BleedColors {
  const token = (part: string) => SEMANTIC_VARS[`--sanity-color-bleed-${tone}-${state}-${part}`]!
  return {
    bg: token('bg'),
    border: token('border'),
    fg: token('fg'),
    icon: token('icon'),
    mutedFg: token('muted-fg'),
  }
}

const bleedStyles = stylex.create({
  item: (
    enabledBg: string,
    enabledFg: string,
    enabledIcon: string,
    enabledMutedFg: string,
    hoveredBg: string,
    hoveredFg: string,
    pressedBg: string,
    pressedFg: string,
    disabledFg: string,
  ) => ({
    '--item-icon-color': enabledIcon,
    '--item-muted-fg-color': enabledMutedFg,
    'backgroundColor': {'default': enabledBg, ':hover': hoveredBg, ':active': pressedBg},
    'color': {
      'default': enabledFg,
      ':hover': hoveredFg,
      ':active': pressedFg,
      ':disabled': disabledFg,
    },
  }),
  selected: (bg: string, fg: string, icon: string, mutedFg: string) => ({
    '--item-icon-color': icon,
    '--item-muted-fg-color': mutedFg,
    'backgroundColor': bg,
    'color': fg,
  }),
  muted: (fg: string, hoveredFg: string, pressedFg: string) => ({
    color: {'default': fg, ':hover': hoveredFg, ':active': pressedFg},
  }),
  highlighted: (bg: string, fg: string, mutedFg: string) => ({
    '--item-muted-fg-color': mutedFg,
    'backgroundColor': bg,
    'color': fg,
  }),
  disabled: (fg: string, icon: string, mutedFg: string) => ({
    '--item-icon-color': icon,
    '--item-muted-fg-color': mutedFg,
    'backgroundColor': 'transparent',
    'color': fg,
  }),
})

/**
 * The colours of a list item (menu item, tab): transparent at rest and tinted on hover and press, in
 * the item's tone, from the theme's `bleed` tokens.
 */
export function bleedItemStyle(tone: SelectableTone = 'default') {
  const enabled = bleed(tone, 'enabled')
  const hovered = bleed(tone, 'hovered')
  const pressed = bleed(tone, 'pressed')
  const disabled = bleed(tone, 'disabled')
  return bleedStyles.item(
    enabled.bg,
    enabled.fg,
    enabled.icon,
    enabled.mutedFg,
    hovered.bg,
    hovered.fg,
    pressed.bg,
    pressed.fg,
    disabled.fg,
  )
}

/** The muted text colours of a list item, in its tone. Apply it after `bleedItemStyle`. */
export function bleedMutedStyle(tone: SelectableTone = 'default') {
  return bleedStyles.muted(
    bleed(tone, 'enabled').mutedFg,
    bleed(tone, 'hovered').mutedFg,
    bleed(tone, 'pressed').mutedFg,
  )
}

/** The colours of a list item that is selected or pressed, in its tone. */
export function bleedSelectedStyle(tone: SelectableTone = 'default') {
  const {bg, fg, icon, mutedFg} = bleed(tone, 'selected')
  return bleedStyles.selected(bg, fg, icon, mutedFg)
}

/** The colours of a list item the keyboard or pointer is on, in its tone. */
export function bleedHighlightedStyle(tone: SelectableTone = 'default') {
  const {bg, fg, mutedFg} = bleed(tone, 'hovered')
  return bleedStyles.highlighted(bg, fg, mutedFg)
}

/** The colours of a disabled list item, in its tone. */
export function bleedDisabledStyle(tone: SelectableTone = 'default') {
  const {fg, icon, mutedFg} = bleed(tone, 'disabled')
  return bleedStyles.disabled(fg, icon, mutedFg)
}
