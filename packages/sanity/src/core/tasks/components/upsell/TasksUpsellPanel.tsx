import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'

import {UpsellPanel} from '../../../studio/upsell/UpsellPanel'
import {useTasksUpsell} from '../../context/upsell/useTasksUpsell'

const styles = stylex.create({
  container: {
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-1'],
    width: '100%',
  },
  panel: {
    marginBottom: primitives['--sanity-space-6'],
  },
})

/** The upsell panel at the top of the tasks sidebar in upsell mode */
export function TasksUpsellPanel() {
  const upsell = useTasksUpsell()

  return (
    <VStack xstyle={styles.container}>
      <div {...stylex.props(styles.panel)}>
        <UpsellPanel upsell={upsell} />
      </div>
    </VStack>
  )
}
