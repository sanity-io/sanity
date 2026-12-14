import {HStack} from '@astryxdesign/core/HStack'
import {Skeleton} from '@astryxdesign/core/Skeleton'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

const styles = stylex.create({
  lines: {
    flexBasis: '0%',
    flexGrow: 1,
    marginLeft: primitives['--sanity-space-3'],
  },
})

export function FileSkeleton() {
  return (
    <HStack align="center" justify="start" padding={2}>
      <Skeleton height={24} radius={1} width={24} />
      <VStack gap={2} xstyle={styles.lines}>
        <Skeleton height={16} radius={1} width="100%" />
        <Skeleton height={16} radius={1} width="100%" />
      </VStack>
    </HStack>
  )
}
