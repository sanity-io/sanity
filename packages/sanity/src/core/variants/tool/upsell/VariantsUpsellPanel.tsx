import {HStack} from '@astryxdesign/core/HStack'
import {VStack} from '@astryxdesign/core/VStack'
import {primitives} from '@repo/eval-sanity-theme/astryx/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'

import {UpsellPanel} from '../../../studio/upsell/UpsellPanel'
import {useVariantsUpsell} from '../../contexts/upsell/useVariantsUpsell'
import {VariantIllustration} from '../resources/VariantIllustration'

const styles = stylex.create({
  root: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  // container[0]: as wide as its content, up to the smallest container
  panel: {
    flexShrink: 0,
    marginInline: 'auto',
    maxWidth: primitives['--sanity-container-0'],
    paddingBlock: primitives['--sanity-space-1'],
    paddingInline: primitives['--sanity-space-4'],
    width: 'auto',
  },
  upsell: {
    paddingTop: primitives['--sanity-space-2'],
  },
})

/**
 * Empty state of the Variants tool when the plan lacks content variants. Same shape as the
 * releases schedules upsell: the variant illustration, then `UpsellPanel` with no cover image
 * (the illustration takes its place). The panel starts the content request when it mounts.
 *
 * @internal
 */
export function VariantsUpsellPanel(): React.JSX.Element {
  const upsell = useVariantsUpsell()

  return (
    <VStack
      align="center"
      data-testid="variants-upsell-panel"
      justify="center"
      xstyle={styles.root}
    >
      <motion.div
        animate={{opacity: 1}}
        initial={{opacity: 0}}
        transition={{duration: 0.3, ease: 'easeInOut'}}
      >
        <div {...stylex.props(styles.panel)}>
          <VStack align="center">
            <VariantIllustration />
            <div {...stylex.props(styles.upsell)}>
              <UpsellPanel
                align="center"
                border={false}
                hideImage
                layout="vertical"
                upsell={upsell}
              />
            </div>
          </VStack>
        </div>
      </motion.div>
    </VStack>
  )
}
