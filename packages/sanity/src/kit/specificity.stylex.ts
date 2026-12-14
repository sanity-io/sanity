import * as stylex from '@stylexjs/stylex'

/**
 * StyleX emits every declaration as a single-class selector, which loses to a rule of the same
 * specificity that is injected later: `@sanity/ui` v4's styled-components, whose `<style>` tags
 * are added to the page at render time, and `ui5`'s static sheet. Nest a value under
 * `[specificity.outrank]` to make it beat those, the way Panda's doubled `&&` class did, while
 * still losing to inline styles.
 *
 * Only for styles that override a rule of a component this stack replaces. A style that competes
 * with another StyleX style needs no help: `stylex.props()` merges them by argument order.
 */
export const specificity = stylex.defineConsts({
  outrank: ':not(#\\#)',
})
