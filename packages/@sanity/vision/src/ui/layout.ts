import * as stylex from '@stylexjs/stylex'

/**
 * The flex and sizing props the `ui5` `Box` and `Flex` took (`flexGrow`, `flexBasis`, `minWidth`,
 * `overflow` and the like), as StyleX styles for the `xstyle` of an Astryx stack.
 */
export const layout = stylex.create({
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
  /** `flexWrap="wrap"` */
  wrap: {flexWrap: 'wrap'},
  alignBaseline: {alignItems: 'baseline'},
  alignStart: {alignItems: 'flex-start'},
  /** `display: block` */
  block: {display: 'block'},
  /** A list the `ul` and `ol` elements of Vision render without markers or margins */
  plainList: {listStyle: 'none', margin: 0, padding: 0},
})
