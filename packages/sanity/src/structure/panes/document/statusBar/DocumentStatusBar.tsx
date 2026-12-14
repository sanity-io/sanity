import {HStack} from '@astryxdesign/core/HStack'
import * as stylex from '@stylexjs/stylex'
import {type Ref, useCallback, useMemo, useState} from 'react'
import {usePerspective, useWorkspace} from 'sanity'

import {StudioCard} from '../../../../core/astryx'
import {getCreatableVariantTarget} from '../../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../../core/perspective/getDefaultVariant'
import {isReleaseDocument} from '../../../../core/releases/store/types'
import {isPublishedPerspective} from '../../../../core/releases/util/util'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {SpacerButton} from '../../../components/spacerButton/SpacerButton'
import {EMPTY_PARAMS} from '../constants'
import {DocumentGroupInventoryButton} from '../documentPanel/header/DocumentGroupInventoryButton'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentBadges} from './DocumentBadges'
import {DocumentStatusBarActions, HistoryStatusBarActions} from './DocumentStatusBarActions'
import {DocumentStatusLine} from './DocumentStatusLine'
import {RevisionStatusLine} from './RevisionStatusLine'
import {useResizeObserver} from './useResizeObserver'

const fadeIn = stylex.keyframes({
  from: {opacity: 0.2},
  to: {opacity: 1},
})

const styles = stylex.create({
  root: {
    animationName: fadeIn,
    animationDuration: '0.3s',
    animationTimingFunction: 'ease-out',
  },
  grow: {
    flexBasis: '0%',
    flexGrow: 1,
  },
  actions: {
    flexShrink: 0,
    marginLeft: 'auto',
  },
  actionsGreyed: {
    flexShrink: 0,
  },
})

export interface DocumentStatusBarProps {
  actionsBoxRef?: Ref<HTMLDivElement>
}

const CONTAINER_BREAKPOINT = 480 // px

export function DocumentStatusBar(props: DocumentStatusBarProps) {
  const {actionsBoxRef} = props
  const {editState, revisionNotFound, targetDocumentState} = useDocumentPane()
  const {params = EMPTY_PARAMS} = usePaneRouter()
  const {selectedPerspective, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)

  const showingRevision = Boolean(params.rev)
  const {beta} = useWorkspace()
  // The way into the document group inventory sits in the bottom bar, before the actions
  // (Variants open beta, 27 Oct), and stays usable in every state of the bar.
  const inventoryButton =
    beta?.documentGroupInventory?.enabled === true && !showingRevision ? (
      <DocumentGroupInventoryButton />
    ) : null
  // The bar is always there (team call, 29 Oct): when the chosen variant has no document in this
  // perspective, there is no status line and the actions show greyed, so the layout does not
  // change between states.
  const variantNotReady = Boolean(
    selectedVariantName &&
    targetDocumentState.status !== 'ready' &&
    !getCreatableVariantTarget(targetDocumentState),
  )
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
    <StudioCard
      key={showingRevision ? 'revision' : 'published'}
      tone={showingRevision ? 'caution' : undefined}
      radius={3}
      ref={setRootElement}
      padding={2}
      xstyle={styles.root}
    >
      {shouldRender && (
        <HStack
          align="stretch"
          gap={1}
          justify="between"
          paddingInlineStart={showingRevision ? 0 : 1}
          paddingInlineEnd={showingRevision ? 0 : 1}
        >
          <HStack
            align="center"
            gap={collapsed ? 2 : 3}
            wrap="wrap"
            paddingInlineEnd={3}
            xstyle={styles.grow}
          >
            <HStack align="center">
              {showingRevision ? <RevisionStatusLine /> : <DocumentStatusLine />}
              <SpacerButton />
            </HStack>
            <DocumentBadges />
          </HStack>

          <HStack align="start" justify="end" ref={actionsBoxRef} xstyle={styles.actions}>
            <SpacerButton />
            <HStack align="center" gap={2}>
              {inventoryButton}
              {actions}
            </HStack>
          </HStack>
        </HStack>
      )}
      {/* Nothing to show in the bar (a variant with no document here, the published perspective with
          no published document, a release the document is not in): Manage versions stays, and the
          actions grey only for a variant that is not ready. */}
      {!shouldRender &&
      !showingRevision &&
      editState?.ready &&
      (variantNotReady || inventoryButton) ? (
        <HStack
          align="stretch"
          gap={1}
          justify="end"
          paddingInlineStart={1}
          paddingInlineEnd={1}
          data-testid={variantNotReady ? 'document-status-bar-greyed' : 'document-status-bar-empty'}
        >
          <HStack align="start" justify="end" xstyle={styles.actionsGreyed}>
            <SpacerButton />
            <HStack align="center" gap={2}>
              {inventoryButton}
              {variantNotReady ? <DocumentStatusBarActions disabled /> : null}
            </HStack>
          </HStack>
        </HStack>
      ) : null}
    </StudioCard>
  )
}
