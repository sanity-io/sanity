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
    'backgroundColor': {
      'default': 'var(--_sel-bg)',
      ':hover': 'var(--_sel-hovered-bg)',
      ':active': 'var(--_sel-pressed-bg)',
    },
    'color': {
      'default': 'var(--_sel-fg)',
      ':hover': 'var(--_sel-hovered-fg)',
      ':active': 'var(--_sel-pressed-fg)',
    },
    'borderColor': {
      'default': 'var(--_sel-border)',
      ':hover': 'var(--_sel-hovered-border)',
      ':active': 'var(--_sel-pressed-border)',
    },
  },
})

export const selectableStyle = styles.root

/**
 * The custom properties `selectableStyle` reads, for a kind, a tone and whether the element is
 * selected. A selected element keeps its selected colours on hover and press.
 */
export function selectableVars(
  kind: SelectableKind,
  tone: StateTone,
  selected = false,
): CSSProperties {
  const base = `--sanity-color-${kind}-${themeTone(tone)}`
  const resting = selected ? 'selected' : 'enabled'
  const hovered = selected ? 'selected' : 'hovered'
  const pressed = selected ? 'selected' : 'pressed'

  return {
    '--_sel-bg': `var(${base}-${resting}-bg)`,
    '--_sel-fg': `var(${base}-${resting}-fg)`,
    '--_sel-border': `var(${base}-${resting}-border)`,
    '--_sel-icon': `var(${base}-${resting}-icon)`,
    '--_sel-hovered-bg': `var(${base}-${hovered}-bg)`,
    '--_sel-hovered-fg': `var(${base}-${hovered}-fg)`,
    '--_sel-hovered-border': `var(${base}-${hovered}-border)`,
    '--_sel-pressed-bg': `var(${base}-${pressed}-bg)`,
    '--_sel-pressed-fg': `var(${base}-${pressed}-fg)`,
    '--_sel-pressed-border': `var(${base}-${pressed}-border)`,
  } as CSSProperties
}
