import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

/**
 * The flex and sizing props the `ui5` `Box` and `Flex` took (`flexGrow`, `flexBasis`, `minWidth`,
 * `overflow` and the like), as StyleX styles for the `xstyle` of an Astryx stack.
 */
export const layoutStyles = stylex.create({
  /** `flexGrow={1} flexBasis="0%"`: takes the space left over */
  grow: {flexGrow: 1, flexBasis: '0%'},
  /** `flexGrow={1}` alone */
  growOnly: {flexGrow: 1},
  /** `flexShrink={0}` */
  noShrink: {flexShrink: 0},
  /** `flexShrink={1}` */
  shrink: {flexShrink: 1},
  /** `minWidth="0"` */
  minWidth0: {minWidth: 0},
  /** `minHeight="0"` */
  minHeight0: {minHeight: 0},
  /** `height="100%"` */
  fullHeight: {height: '100%'},
  /** `width="100%"` */
  fullWidth: {width: '100%'},
  overflowAuto: {overflow: 'auto'},
  overflowHidden: {overflow: 'hidden'},
  /** `justify="flex-start"` of a button: its content starts at the leading edge */
  justifyStart: {justifyContent: 'flex-start'},
  /** `flexWrap="wrap"` */
  wrap: {flexWrap: 'wrap'},
  alignBaseline: {alignItems: 'baseline'},
  alignStart: {alignItems: 'flex-start'},
  marginTop1: {marginTop: primitives['--sanity-space-1']},
  marginTop2: {marginTop: primitives['--sanity-space-2']},
  marginTop3: {marginTop: primitives['--sanity-space-3']},
  /** A 1px border in the border color of the card the element sits in */
  borderTop: {
    borderTopColor: 'var(--card-border-color)',
    borderTopStyle: 'solid',
    borderTopWidth: 1,
  },
  borderRight: {
    borderRightColor: 'var(--card-border-color)',
    borderRightStyle: 'solid',
    borderRightWidth: 1,
  },
  borderBottom: {
    borderBottomColor: 'var(--card-border-color)',
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
  },
  borderLeft: {
    borderLeftColor: 'var(--card-border-color)',
    borderLeftStyle: 'solid',
    borderLeftWidth: 1,
  },
  /** `grid-template-rows` and `grid-template-columns` of an Astryx grid */
  gridRows: (template: string) => ({gridTemplateRows: template}),
  gridColumns: (template: string) => ({gridTemplateColumns: template}),
  /** Keeps an element with the `hidden` attribute hidden, which a `display` rule would show */
  displayNone: {display: 'none'},
  /** `display: flex` with `flex-direction: column` */
  flexColumn: {display: 'flex', flexDirection: 'column'},
  /** `display: block` */
  block: {display: 'block'},
  /** Visible to assistive technology only */
  visuallyHidden: {
    borderWidth: 0,
    clip: 'rect(0, 0, 0, 0)',
    height: 1,
    margin: -1,
    overflow: 'hidden',
    padding: 0,
    position: 'absolute',
    whiteSpace: 'nowrap',
    width: 1,
  },
  /** A list the `ul` and `ol` elements of Vision render without markers or margins */
  plainList: {listStyle: 'none', margin: 0, padding: 0},
})
