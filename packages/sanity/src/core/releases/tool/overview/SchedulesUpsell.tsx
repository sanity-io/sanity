import {VStack} from '@astryxdesign/core/VStack'
import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'
import {type ComponentProps} from 'react'

import {useSingleDocReleaseEnabled} from '../../../singleDocRelease/context/SingleDocReleaseEnabledProvider'
import {useSingleDocReleaseUpsell} from '../../../singleDocRelease/context/SingleDocReleaseUpsellProvider'
import {UpsellPanel} from '../../../studio/upsell/UpsellPanel'
import {useReleasesUpsell} from '../../contexts/upsell/useReleasesUpsell'
import {ReleaseIllustration} from '../resources/ReleaseIllustration'
import {type CardinalityView} from './queryParamUtils'

const layout = stylex.create({
  flexBasis0FlexGrow1: {flexBasis: '0%', flexGrow: 1},
  paddingTop8: {paddingTop: 8},
  panel: {
    flexShrink: 0,
    marginInline: 'auto',
    maxWidth: 'var(--sanity-container-0)',
    paddingBlock: 4,
    paddingInline: 20,
  },
})

function UpsellIllustrationPanel({upsell}: Pick<ComponentProps<typeof UpsellPanel>, 'upsell'>) {
  return (
    <VStack align="center" justify="center" xstyle={layout.flexBasis0FlexGrow1}>
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        transition={{duration: 0.3, ease: 'easeInOut'}}
      >
        <VStack xstyle={layout.panel}>
          <VStack align="center">
            <ReleaseIllustration />
            <div {...stylex.props(layout.paddingTop8)}>
              <UpsellPanel
                align="center"
                layout="vertical"
                hideImage
                border={false}
                upsell={upsell}
              />
            </div>
          </VStack>
        </VStack>
      </motion.div>
    </VStack>
  )
}

const SingleDocReleasesUpsell = () => {
  const {mode} = useSingleDocReleaseEnabled()
  const upsell = useSingleDocReleaseUpsell()

  if (mode !== 'upsell') {
    return null
  }
  return <UpsellIllustrationPanel upsell={upsell} />
}

const ReleasesUpsell = () => {
  const upsell = useReleasesUpsell()

  if (upsell.mode === 'default') {
    return null
  }
  return <UpsellIllustrationPanel upsell={upsell} />
}

export function SchedulesUpsell({cardinalityView}: {cardinalityView: CardinalityView}) {
  if (cardinalityView === 'drafts') {
    return <SingleDocReleasesUpsell />
  }
  if (cardinalityView === 'releases') {
    return <ReleasesUpsell />
  }
  return null
}
