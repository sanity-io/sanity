import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * Text colours by tone, for the few places a `@sanity/ui` `Text` took a `tone`. Astryx text only
 * knows `primary`, `secondary` and `accent`.
 *
 * @internal
 */
export const textToneStyles = stylex.create({
  default: {color: semantic['--sanity-color-surface-default-fg']},
  primary: {color: semantic['--sanity-color-surface-primary-fg']},
  positive: {color: semantic['--sanity-color-surface-positive-fg']},
  caution: {color: semantic['--sanity-color-surface-caution-fg']},
  critical: {color: semantic['--sanity-color-surface-critical-fg']},
  suggest: {color: semantic['--sanity-color-surface-suggest-fg']},
})

/**
 * The muted colour of the nearest card, for what a `@sanity/ui` `Text` or `Icon` showed with `muted`.
 * Astryx's own `secondary` colour does not follow the tone of the card the text sits in.
 *
 * @internal
 */
export const mutedStyles = stylex.create({
  text: {
    color: `var(--card-muted-fg-color, ${semantic['--sanity-color-surface-default-muted-fg']})`,
  },
})

/**
 * Icon colours by tone.
 *
 * @internal
 */
export const iconToneStyles = stylex.create({
  default: {color: semantic['--sanity-color-surface-default-icon']},
  primary: {color: semantic['--sanity-color-surface-primary-icon']},
  positive: {color: semantic['--sanity-color-surface-positive-icon']},
  caution: {color: semantic['--sanity-color-surface-caution-icon']},
  critical: {color: semantic['--sanity-color-surface-critical-icon']},
  suggest: {color: semantic['--sanity-color-surface-suggest-icon']},
})

/**
 * The pixel size of an icon next to text of the `@sanity/ui` text size 0 to 4 (17px to 33px),
 * which Astryx's four icon sizes do not hit.
 *
 * @internal
 */
export const iconSizeStyles = stylex.create({
  size0: {
    width: primitives['--sanity-font-text-0-icon-size'],
    height: primitives['--sanity-font-text-0-icon-size'],
  },
  size1: {
    width: primitives['--sanity-font-text-1-icon-size'],
    height: primitives['--sanity-font-text-1-icon-size'],
  },
  size2: {
    width: primitives['--sanity-font-text-2-icon-size'],
    height: primitives['--sanity-font-text-2-icon-size'],
  },
  size3: {
    width: primitives['--sanity-font-text-3-icon-size'],
    height: primitives['--sanity-font-text-3-icon-size'],
  },
  size4: {
    width: primitives['--sanity-font-text-4-icon-size'],
    height: primitives['--sanity-font-text-4-icon-size'],
  },
})

/** @internal */
export type TextTone = keyof typeof textToneStyles
