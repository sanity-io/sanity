import {css} from '#styled-system/css'

/*
 * What a call site writes to beat a kit component's own rule (the migrate skill's rule): its class,
 * doubled. It has to win over every rule the kit sets for the same property.
 *
 * Panda orders rules of equal specificity by their value, so a kit rule that is doubled as well
 * beats an override whose value sorts before `var(` (a literal colour), and loses to one that sorts
 * after it. The test covers both.
 */

/** A literal colour: sorts before the `var(--card-*)` the kit paints with */
export const literalOverride = css({
  '&&': {color: 'rgb(255, 0, 255)'},
})

/** A token: a `var(--colors-*)` */
export const tokenOverride = css({
  '&&': {color: '{colors.solid.critical.enabled.bg}'},
})
