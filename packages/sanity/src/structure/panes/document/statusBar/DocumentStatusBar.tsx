import {Card} from '@sanity/ui'
import {type Ref, useCallback, useMemo, useState, ViewTransition} from 'react'
import {usePerspective} from 'sanity'
import {Flex} from 'ui5'

import {getCreatableVariantTarget} from '../../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../../core/perspective/getDefaultVariant'
import {isReleaseDocument} from '../../../../core/releases/store/types'
import {isPublishedPerspective} from '../../../../core/releases/util/util'
import {studioViewTransitionClass} from '../../../../core/viewTransitions/transitionTypes'
import {
  FADE_IN_TRANSITION_TYPE,
  useValueInTransition,
} from '../../../../core/viewTransitions/useValueInTransition'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {SpacerButton} from '../../../components/spacerButton/SpacerButton'
import {EMPTY_PARAMS} from '../constants'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentBadges} from './DocumentBadges'
import {statusBarEnter} from './DocumentStatusBar.css'
import {DocumentStatusBarActions, HistoryStatusBarActions} from './DocumentStatusBarActions'
import {DocumentStatusLine} from './DocumentStatusLine'
import {RevisionStatusLine} from './RevisionStatusLine'
import {useResizeObserver} from './useResizeObserver'

export interface DocumentStatusBarProps {
  actionsBoxRef?: Ref<HTMLDivElement>
}

const CONTAINER_BREAKPOINT = 480 // px

const NO_ANIMATION = studioViewTransitionClass('none')
const STATUS_BAR_ENTER = studioViewTransitionClass(statusBarEnter)

export function DocumentStatusBar(props: DocumentStatusBarProps) {
  const {actionsBoxRef} = props
  const {editState, revisionNotFound, targetDocumentState} = useDocumentPane()
  const {params = EMPTY_PARAMS} = usePaneRouter()
  const {selectedPerspective, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)

  // Switching between a revision and the document remounts the bar, which fades in as it mounts,
  // in a transition of its own
  const showingRevision = useValueInTransition(Boolean(params.rev), FADE_IN_TRANSITION_TYPE)
  const [collapsed, setCollapsed] = useState<boolean | null>(null)
  const [rootElement, setRootElement] = useState<HTMLDivElement | null>(null)

  const handleResize = useCallback((event: ResizeObserverEntry) => {
    setCollapsed(event.contentRect.width < CONTAINER_BREAKPOINT)
  }, [])

  useResizeObserver({element: rootElement, onResize: handleResize})

  const shouldRender = useMemo(() => {
    const isReady = Boolean(editState?.ready && typeof collapsed === 'boolean')

    // Hide the footer (status + actions) when a variant is requested but its target document has
    // not resolved to an editable version (missing, invalid selection, or mid-transition).
    // Mirrors the not-in-variant banner and read-only form state. Exception: a creatable missing
    // draft variant is editable (typing creates it), so the footer renders like the base
    // published-with-no-draft experience.
    if (
      selectedVariantName &&
      targetDocumentState.status !== 'ready' &&
      !getCreatableVariantTarget(targetDocumentState)
    ) {
      return false
    }

    // Prefer `targetDocument` so published / release variants (which are not always present on
    // `editState.published`) still render the footer.
    const hasTargetDocument =
      targetDocumentState.status === 'ready' && Boolean(targetDocumentState.targetDocument)
    if (hasTargetDocument) {
      return isReady
    }

    if (selectedPerspective) {
      if (isPublishedPerspective(selectedPerspective)) {
        return isReady && Boolean(editState?.published)
      }
      if (isReleaseDocument(selectedPerspective)) {
        return isReady && Boolean(editState?.version)
      }
    }

    return isReady
  }, [collapsed, editState, selectedPerspective, selectedVariantName, targetDocumentState])

  let actions: React.JSX.Element | null = null
  if (showingRevision) {
    actions = <HistoryStatusBarActions />
  } else {
    actions = <DocumentStatusBarActions />
  }

  if (showingRevision && revisionNotFound) {
    return null
  }

  return (
    <ViewTransition
      default={NO_ANIMATION}
      enter={STATUS_BAR_ENTER}
      key={showingRevision ? 'revision' : 'published'}
    >
      <Card
        tone={showingRevision ? 'caution' : undefined}
        radius={3}
        ref={setRootElement}
        sizing="border"
        padding={2}
      >
        {shouldRender && (
          <Flex
            alignItems="stretch"
            gap={1}
            justifyContent="space-between"
            paddingLeft={showingRevision ? 0 : 1}
            paddingRight={showingRevision ? 0 : 1}
          >
            <Flex
              alignItems="center"
              flexBasis="0%"
              flexGrow={1}
              gap={collapsed ? 2 : 3}
              flexWrap="wrap"
              paddingRight={3}
            >
              <Flex alignItems="center">
                {showingRevision ? <RevisionStatusLine /> : <DocumentStatusLine />}
                <SpacerButton />
              </Flex>
              <DocumentBadges />
            </Flex>

            <Flex
              alignItems="flex-start"
              justifyContent="flex-end"
              ref={actionsBoxRef}
              style={{flexShrink: 0, marginLeft: 'auto'}}
            >
              <SpacerButton />
              {actions}
            </Flex>
          </Flex>
        )}
      </Card>
    </ViewTransition>
  )
}
