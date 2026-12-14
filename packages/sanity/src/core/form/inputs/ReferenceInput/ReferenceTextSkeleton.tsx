import {Skeleton} from '@astryxdesign/core/Skeleton'
import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  title: {
    maxWidth: '320px',
  },
  subtitle: {
    maxWidth: '200px',
  },
})

/**
 * The two lines of text the previews of the cross-dataset and global document references show
 * while their document loads.
 *
 * @internal
 */
export function ReferenceTextSkeleton() {
  return (
    <VStack gap={2} padding={1}>
      <div {...stylex.props(styles.title)}>
        <Skeleton height={23} radius={1} />
      </div>
      <div {...stylex.props(styles.subtitle)}>
        <Skeleton height={19} radius={1} />
      </div>
    </VStack>
  )
}
