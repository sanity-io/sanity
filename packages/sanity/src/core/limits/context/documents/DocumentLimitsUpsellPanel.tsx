import {lazy, Suspense, ViewTransition} from 'react'
import {Container, Flex} from 'ui5'

import {LoadingBlock} from '../../../components/loadingBlock/LoadingBlock'
import {FallbackErrorScreen} from '../../../studio/screens/FallbackErrorScreen'
import {studioViewTransitionClass} from '../../../viewTransitions/transitionTypes'
import {
  FADE_IN_TRANSITION_TYPE,
  useValueInTransition,
} from '../../../viewTransitions/useValueInTransition'
import {panelEnter} from './DocumentLimitsUpsellPanel.css'
import {useDocumentLimitsUpsellContext} from './DocumentLimitUpsellProvider'

// The studio layout renders this panel only once a tool fails on the document limit
const UpsellPanel = lazy(() => import('../../../studio/upsell/UpsellPanel.lazy'))

const NO_ANIMATION = studioViewTransitionClass('none')
const PANEL_ENTER = studioViewTransitionClass(panelEnter)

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
  // The panel fades in as it mounts, in a transition of its own. The loading block shows until
  // then, as the boundary's content rather than its fallback, so a panel that still has to load
  // holds the transition, and keeps its type, instead of being revealed without it.
  const shown = useValueInTransition(true, FADE_IN_TRANSITION_TYPE, false)
  const loading = <LoadingBlock title="Loading documents limit" showText />

  return (
    <Suspense fallback={loading}>
      {shown ? (
        <ViewTransition default={NO_ANIMATION} enter={PANEL_ENTER}>
          <Flex height="100%" justifyContent="center" alignItems="center" padding={4}>
            <Container size={0}>
              <UpsellPanel
                upsell={upsell}
                unavailable={<FallbackErrorScreen error={error} onReset={onReset} />}
              />
            </Container>
          </Flex>
        </ViewTransition>
      ) : (
        loading
      )}
    </Suspense>
  )
}
