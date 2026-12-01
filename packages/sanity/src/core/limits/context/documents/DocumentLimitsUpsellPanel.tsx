import {motion} from 'motion/react'
import {lazy, Suspense} from 'react'
import {Container, Flex} from 'ui5'

import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {FallbackErrorScreen} from '../../../studio/screens/FallbackErrorScreen'
import {useDocumentLimitsUpsellContext} from './DocumentLimitUpsellProvider'

// The studio layout renders this panel only once a tool fails on the document limit
const UpsellPanel = lazy(() => import('../../../studio/upsell/UpsellPanel.lazy'))

interface DocumentLimitsUpsellPanelProps {
  /** The document limit error the tool failed on */
  error: Error
  /** Clears the error in the boundary that caught it */
  onReset: () => void
}

/**
 * The screen shown in place of a tool that failed on the document limit. The lazy panel waits
 * behind this boundary, so that wait stays in the tool area. When the upsell content cannot be
 * loaded, the error screen is shown instead, so the user is never left with an empty tool area.
 */
export function DocumentLimitsUpsellPanel({error, onReset}: DocumentLimitsUpsellPanelProps) {
  const upsell = useDocumentLimitsUpsellContext()

  return (
    <Suspense fallback={<LoadingBlock title="Loading documents limit" showText />}>
      <Flex height="100%" justifyContent="center" alignItems="center" padding={4}>
        <motion.div
          initial={{opacity: 0, scale: 0.95}}
          animate={{opacity: 1, scale: 1}}
          transition={{duration: 0.2}}
        >
          <Container size={0}>
            <UpsellPanel
              upsell={upsell}
              unavailable={<FallbackErrorScreen error={error} onReset={onReset} />}
            />
          </Container>
        </motion.div>
      </Flex>
    </Suspense>
  )
}
