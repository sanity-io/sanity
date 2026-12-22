import {useMemo} from 'react'
import {type TargetPerspective, usePerspective, useWorkspace} from 'sanity'

import {useDocumentVersions} from '../../../../../../../core/releases/hooks/useDocumentVersions'
import {isPublishedPerspective} from '../../../../../../../core/releases/util/util'
import {
  useAgentVersionDisplay,
  type AgentVersionDisplay,
} from '../../../../../../../core/store/agent/useAgentVersionDisplay'
import {
  getPublishedId,
  getVersionFromId,
  getVersionId,
} from '../../../../../../../core/util/draftUtils'
import {DEFAULT_VARIANT_TYPE_KEY} from '../../../../../../../core/variants/util/variantType'
import {isLiveEditEnabled} from '../../../../../../components/paneItem/helpers'
import {usePerspectiveNavigator} from '../../../../../../hooks/usePerspectiveNavigator'
import {useDocumentPane} from '../../../../useDocumentPane'
import {useSelectedVariant} from '../variants/useSelectedVariant'
import {getNavigationBadges} from './getNavigationBadges'

/** @internal */
export interface NavigationBadgeState {
  /** The selected variant has a version in this bundle. */
  active: boolean
  /** This bundle is the global perspective. */
  selected: boolean
}

/** @internal */
export interface NavigationBadges {
  published: NavigationBadgeState
  /** `undefined` when the workspace has no draft model. */
  draft: NavigationBadgeState | undefined
  /** The current user's agent bundle, when the selected variant has a version in it. */
  agent: {bundleId: string; display: AgentVersionDisplay; selected: boolean} | undefined
  /** Changes the global perspective. The selected variant stays as it is. */
  navigate: (perspective: TargetPerspective) => void
}

/**
 * The badges of the document panel navigation. They follow the selected variant (Default when
 * none is selected), and which one is selected follows the global perspective, not the displayed
 * document, whose id is an opaque `versions.*` id once a variant is selected.
 *
 * @internal
 */
export function useNavigationBadges(): NavigationBadges {
  const {documentId, schemaType} = useDocumentPane()
  const {selectedPerspectiveName} = usePerspective()
  const {document} = useWorkspace()
  const selectedVariant = useSelectedVariant(DEFAULT_VARIANT_TYPE_KEY)
  const groupId = getPublishedId(documentId)
  const {versions} = useDocumentVersions({documentId: groupId})
  const {navigate} = usePerspectiveNavigator()

  const variantId = selectedVariant?._id
  const state = useMemo(() => getNavigationBadges({versions, variantId}), [versions, variantId])

  // Agent bundle ownership is resolved from version ids, and variant versions have opaque ids, so
  // ask about the id each bundle would have outside a variant.
  const agentVersionIds = useMemo(
    () => state.agentBundleIds.map((bundleId) => getVersionId(groupId, bundleId)),
    [groupId, state.agentBundleIds],
  )
  const {filteredVersionIds, getVersionDisplay} = useAgentVersionDisplay(
    agentVersionIds,
    selectedPerspectiveName,
  )

  const isLiveEdit = isLiveEditEnabled(schemaType)
  const isDraftModelEnabled = document.drafts.enabled
  const isDraftsPerspective = selectedPerspectiveName === undefined

  const agent = useMemo(() => {
    const versionId = filteredVersionIds[0]
    const bundleId = versionId ? getVersionFromId(versionId) : undefined
    const display = versionId ? getVersionDisplay(versionId) : null
    if (!bundleId || !display) return undefined
    return {bundleId, display, selected: selectedPerspectiveName === bundleId}
  }, [filteredVersionIds, getVersionDisplay, selectedPerspectiveName])

  return {
    published: {
      active: state.hasPublished,
      // A live-edit document is edited in place, so the drafts perspective shows it as published.
      selected:
        isPublishedPerspective(selectedPerspectiveName ?? '') ||
        (isLiveEdit && isDraftsPerspective),
    },
    // Live-edit types have no drafts, so the badge is hidden unless a draft already exists
    // (e.g. the type was switched to live edit later), which keeps that draft reachable.
    draft:
      (isDraftModelEnabled && !isLiveEdit) || (isLiveEdit && state.hasDraft)
        ? {active: state.hasDraft, selected: isDraftsPerspective && !isLiveEdit}
        : undefined,
    agent,
    navigate,
  }
}
