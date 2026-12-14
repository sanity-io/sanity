import {Skeleton} from '@astryxdesign/core/Skeleton'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  inline: {
    display: 'inline-block',
    verticalAlign: 'middle',
  },
})

/**
 * The placeholder of a line of text of the task components' text size, while a user, document or
 * mention it names loads.
 */
export function TasksTextSkeleton(props: {width?: string}) {
  const {width = '10ch'} = props

  return (
    <Skeleton
      height={primitives['--sanity-font-text-1-line-height']}
      radius={1}
      width={width}
      xstyle={styles.inline}
    />
  )
}
