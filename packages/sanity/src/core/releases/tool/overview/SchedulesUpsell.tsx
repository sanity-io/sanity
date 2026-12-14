import * as stylex from '@stylexjs/stylex'
import {motion} from 'motion/react'
import {type ComponentProps} from 'react'

import {Box, Container, Flex} from '../../../../kit'
import {useSingleDocReleaseEnabled} from '../../../singleDocRelease/context/SingleDocReleaseEnabledProvider'
import {useSingleDocReleaseUpsell} from '../../../singleDocRelease/context/SingleDocReleaseUpsellProvider'
import {UpsellPanel} from '../../../studio/upsell/UpsellPanel'
import {useReleasesUpsell} from '../../contexts/upsell/useReleasesUpsell'
import {ReleaseIllustration} from '../resources/ReleaseIllustration'
import {type CardinalityView} from './queryParamUtils'

const styles = stylex.create({
  panel: {
    width: 'auto',
    flexShrink: 0,
  },
})

function UpsellIllustrationPanel({upsell}: Pick<ComponentProps<typeof UpsellPanel>, 'upsell'>) {
  return (
    <Flex
      flexDirection="column"
      flexBasis="0%"
      flexGrow={1}
      justifyContent={'center'}
      alignItems={'center'}
    >
      <motion.div
        initial={{opacity: 0}}
        animate={{opacity: 1}}
        transition={{duration: 0.3, ease: 'easeInOut'}}
      >
        <Container size={0} padding={4} paddingY={1} xstyle={styles.panel}>
          <Flex alignItems={'center'} flexDirection="column">
            <ReleaseIllustration />
            <Box paddingTop={2}>
              <UpsellPanel
                align="center"
                layout="vertical"
                hideImage
                border={false}
                upsell={upsell}
              />
            </Box>
          </Flex>
        </Container>
      </motion.div>
    </Flex>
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
