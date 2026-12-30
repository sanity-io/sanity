import {Card} from '@sanity/ui'
import {type Ref, useCallback, useMemo, useState} from 'react'
import {usePerspective, useWorkspace} from 'sanity'
import {Flex} from 'ui5'

import {getCreatableVariantTarget} from '../../../../core/hooks/useTargetDocumentState'
import {getDefaultVariant} from '../../../../core/perspective/getDefaultVariant'
import {isReleaseDocument} from '../../../../core/releases/store/types'
import {isPublishedPerspective} from '../../../../core/releases/util/util'
import {useActorAttributionEnabled} from '../../../../core/store/oauthActor/useEventActors'
import {usePaneRouter} from '../../../components/paneRouter/usePaneRouter'
import {SpacerButton} from '../../../components/spacerButton/SpacerButton'
import {EMPTY_PARAMS} from '../constants'
import {DocumentGroupInventoryButton} from '../documentPanel/header/DocumentGroupInventoryButton'
import {useDocumentPane} from '../useDocumentPane'
import {DocumentBadges} from './DocumentBadges'
import {root} from './DocumentStatusBar.css'
import {DocumentStatusBarActions, HistoryStatusBarActions} from './DocumentStatusBarActions'
import {DocumentStatusLine} from './DocumentStatusLine'
import {RevisionStatusLine} from './RevisionStatusLine'
import {useResizeObserver} from './useResizeObserver'

export interface DocumentStatusBarProps {
  actionsBoxRef?: Ref<HTMLDivElement>
}

const CONTAINER_BREAKPOINT = 480 // px

const SHRINKABLE_STATUS_LINE = {minWidth: 0}

export function DocumentStatusBar(props: DocumentStatusBarProps) {
  const {actionsBoxRef} = props
  const {editState, revisionNotFound, targetDocumentState} = useDocumentPane()
  const {params = EMPTY_PARAMS} = usePaneRouter()
  const {selectedPerspective, selectedVariantNames} = usePerspective()
  const selectedVariantName = getDefaultVariant(selectedVariantNames)

  const showingRevision = Boolean(params.rev)
  const {beta} = useWorkspace()
  const statusLineStyle =
    useActorAttributionEnabled() && !showingRevision ? SHRINKABLE_STATUS_LINE : undefined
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
    <Card
      className={root}
      key={showingRevision ? 'revision' : 'published'}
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
            <Flex alignItems="center" style={statusLineStyle}>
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
            <Flex alignItems="center" gap={2}>
              {inventoryButton}
              {actions}
            </Flex>
          </Flex>
        </Flex>
      )}
      {/* Nothing to show in the bar (a variant with no document here, the published perspective with
          no published document, a release the document is not in): Manage versions stays, and the
          actions grey only for a variant that is not ready. */}
      {!shouldRender &&
      !showingRevision &&
      editState?.ready &&
      (variantNotReady || inventoryButton) ? (
        <Flex
          alignItems="stretch"
          gap={1}
          justifyContent="flex-end"
          paddingLeft={1}
          paddingRight={1}
          data-testid={variantNotReady ? 'document-status-bar-greyed' : 'document-status-bar-empty'}
        >
          <Flex alignItems="flex-start" justifyContent="flex-end" style={{flexShrink: 0}}>
            <SpacerButton />
            <Flex alignItems="center" gap={2}>
              {inventoryButton}
              {variantNotReady ? <DocumentStatusBarActions disabled /> : null}
            </Flex>
          </Flex>
        </Flex>
      ) : null}
    </Card>
  )
}
