import {semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * A 1px rule between two groups of a menu. It sits inside a group that is padded 8px across (the
 * menu's inset), so it starts and ends where the rows do instead of running edge to edge.
 *
 * The group's 4px vertical padding is the space on the rule's far side. The margins move the rule
 * into that padding, flush with the group's edge, where a border would sit: the next group's own
 * 4px padding then gives 4px on the near side. The group keeps its layout, as with a border.
 */
const styles = stylex.create({
  root: {
    backgroundColor: semantic['--sanity-color-surface-default-border'],
    flexShrink: 0,
    height: 1,
  },
  // At the end of its group: 4px below the rows, then the group's edge.
  end: {
    marginBottom: -4,
    marginTop: 4,
  },
  // At the start of its group: the group's edge, then 4px above the rows.
  start: {
    marginBottom: 4,
    marginTop: -4,
  },
})

/**
 * The rule between two groups of a perspective menu, inset to the menu's 8px inset with 4px
 * above and below it. Render it inside a group padded `paddingX={2} paddingY={1}`, as the
 * group's first child (`placement="start"`) or its last (`placement="end"`).
 *
 * @internal
 */
export function MenuSectionDivider(props: {placement: 'start' | 'end'}) {
  return (
    <div
      aria-hidden
      data-ui="MenuSectionDivider"
      {...stylex.props(styles.root, props.placement === 'start' ? styles.start : styles.end)}
    />
  )
}
