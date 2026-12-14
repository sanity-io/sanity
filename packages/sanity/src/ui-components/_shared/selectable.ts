import * as stylex from '@stylexjs/stylex'
import {type CSSProperties} from 'react'

import {type StateTone, themeTone} from './tones'

/** The colour families the theme has per tone: a button's modes, and a selectable row. */
export type SelectableKind = 'solid' | 'ghost' | 'bleed' | 'selectable'

const styles = stylex.create({
  /**
   * Paints an element with the theme's colours of one kind and tone. `selectableVars` sets the
   * custom properties it reads, so one set of rules serves every kind, tone and state.
   */
  root: {
    backgroundColor: {
      'default': 'var(--_sel-bg)',
      ':hover': 'var(--_sel-hovered-bg)',
      // The row a command list has made its active one, as the pointer hovering it
      ':is([data-hovered])': 'var(--_sel-hovered-bg)',
      ':active': 'var(--_sel-pressed-bg)',
    },
    color: {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':is([data-hovered])': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
    },
    borderColor: {
      'default': 'var(--_sel-border)',
      ':hover': 'var(--_sel-hovered-border)',
      ':is([data-hovered])': 'var(--_sel-hovered-border)',
      ':active': 'var(--_sel-pressed-border)',
    },
  },
})

export const selectableStyle = styles.root

export interface SelectableState {
  /** A selected element keeps its selected colours on hover and press. */
  selected?: boolean
  /** A pressed element, such as a menu item whose menu is open, shows its pressed colours. */
  pressed?: boolean
  /** A disabled element keeps its disabled colours on hover and press. */
  disabled?: boolean
  /** Leaves the element without a background or border until it is hovered, pressed or selected. */
  transparent?: boolean
}

/** The custom properties `selectableStyle` reads, for a kind, a tone and a state. */
export function selectableVars(
  kind: SelectableKind,
  tone: StateTone,
  {
    selected = false,
    pressed: isPressed = false,
    disabled = false,
    transparent = false,
  }: SelectableState = {},
): CSSProperties {
  const base = `--sanity-color-${kind}-${themeTone(tone)}`
  const resting = disabled ? 'disabled' : selected ? 'selected' : isPressed ? 'pressed' : 'enabled'
  const hovered = disabled ? 'disabled' : selected ? 'selected' : isPressed ? 'pressed' : 'hovered'
  const pressed = disabled ? 'disabled' : selected ? 'selected' : 'pressed'
  const flat = transparent && resting === 'enabled'

  return {
    '--_sel-bg': flat ? 'transparent' : `var(${base}-${resting}-bg)`,
    '--_sel-fg': `var(${base}-${resting}-fg)`,
    '--_sel-border': flat ? 'transparent' : `var(${base}-${resting}-border)`,
    '--_sel-icon': `var(${base}-${resting}-icon)`,
    '--_sel-hovered-bg': `var(${base}-${hovered}-bg)`,
    '--_sel-hovered-fg': `var(${base}-${hovered}-fg)`,
    '--_sel-hovered-border': `var(${base}-${hovered}-border)`,
    '--_sel-pressed-bg': `var(${base}-${pressed}-bg)`,
    '--_sel-pressed-fg': `var(${base}-${pressed}-fg)`,
    '--_sel-pressed-border': `var(${base}-${pressed}-border)`,
  } as CSSProperties
}
