import {Skeleton} from '@astryxdesign/core/Skeleton'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  maxWidth: (px: number) => ({maxWidth: `${px / 16}rem`}),
})

/**
 * The placeholder of one line of text of the preview text size. It is a share of the width of the
 * preview, up to `maxWidth` px.
 */
export function TextLineSkeleton(props: {maxWidth: number; width: `${number}%`}) {
  return (
    <Skeleton
      height={primitives['--sanity-font-text-1-line-height']}
      radius={1}
      width={props.width}
      xstyle={styles.maxWidth(props.maxWidth)}
    />
  )
}
