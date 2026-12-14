import {primitives, semantic} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const BORDER = 'inset 1px 0 0 var(--card-border-color)'
const BORDER_ACTIVE = `inset 2px 0 0 ${semantic['--sanity-color-solid-critical-enabled-bg']}`

/** The list of changes of a field or group: a single, shrinkable column. */
export const changeListStyles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
  },
})

/**
 * The rail beside a change: a line along its start edge, which turns critical while the revert
 * button of the change is hovered, or on hover when the change has an error. An inset shadow draws
 * it, so it takes no room from the padding.
 */
export const changeRailStyles = stylex.create({
  group: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-2'],
    position: 'relative',
    boxShadow: BORDER,
  },
  field: {
    paddingBlock: primitives['--sanity-space-1'],
    paddingInlineStart: primitives['--sanity-space-2'],
    paddingInlineEnd: 0,
    position: 'relative',
    boxShadow: BORDER,
  },
  active: {
    boxShadow: BORDER_ACTIVE,
  },
  activeOnHover: {
    boxShadow: {
      'default': BORDER,
      ':hover': BORDER_ACTIVE,
    },
  },
})
