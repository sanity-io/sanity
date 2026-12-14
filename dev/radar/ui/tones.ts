import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/** The tones the dashboard colours text and surfaces with. */
export type Tone = 'default' | 'transparent' | 'primary' | 'positive' | 'caution' | 'critical'

/** Colours for text that sits on the page background (`xstyle` of an Astryx `Text`). */
export const toneText = stylex.create({
  primary: {color: semantic['--sanity-color-surface-primary-fg']},
  positive: {color: semantic['--sanity-color-surface-positive-fg']},
  caution: {color: semantic['--sanity-color-surface-caution-fg']},
  critical: {color: semantic['--sanity-color-surface-critical-fg']},
})

/** The Astryx `Card` variant that has the colour of a tone. */
export const CARD_VARIANT = {
  default: 'default',
  transparent: 'transparent',
  primary: 'blue',
  positive: 'green',
  caution: 'yellow',
  critical: 'red',
} as const

/** The Astryx `Badge` variant that has the colour of a tone. */
export const BADGE_VARIANT = {
  default: 'neutral',
  transparent: 'neutral',
  primary: 'info',
  positive: 'success',
  caution: 'warning',
  critical: 'error',
} as const
