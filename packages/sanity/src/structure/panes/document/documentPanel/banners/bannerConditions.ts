import {type ReleaseDocument, type SanityDocument} from '@sanity/client'
import {usePerspective, useWorkspace} from 'sanity'

import {type TargetDocumentState} from '../../../../../core/hooks/useTargetDocumentState'
import {
  isPerspectiveWriteable,
  type PerspectiveNotWriteableReason,
} from '../../../../../core/perspective/isPerspectiveWriteable'
import {type TargetPerspective} from '../../../../../core/perspective/types'
import {isReleaseDocument} from '../../../../../core/releases/store/types'
import {
  isDraftPerspective,
  isPublishedPerspective,
  isReleaseScheduledOrScheduling,
} from '../../../../../core/releases/util/util'
import {mustChooseNewDocumentDestination} from '../../../../mustChooseNewDocumentDestination'
import {useDocumentPane} from '../../useDocumentPane'
import {getActiveView} from '../getActiveView'
import {getVariantBannerCase, type VariantBannerCase} from './getVariantBannerCase'

/** Whether the pane shows the form, not a custom component view. */
export function useIsFormView(): boolean {
  const {views, activeViewId} = useDocumentPane()
  return getActiveView(views, activeViewId).type === 'form'
}

/**
 * The banners about editing the document show only in the form view, once the permissions have
 * loaded.
 */
export function useFormBannersAllowed(): boolean {
  const {isPermissionsLoading} = useDocumentPane()
  return useIsFormView() && !isPermissionsLoading
}

export function isScheduledRelease(perspective: TargetPerspective): perspective is ReleaseDocument {
  return isReleaseDocument(perspective) && isReleaseScheduledOrScheduling(perspective)
}

/** The selected release, when it is archived. */
export function getArchivedSelectedRelease(
  perspective: TargetPerspective,
): ReleaseDocument | undefined {
  return !isPublishedPerspective(perspective) &&
    !isDraftPerspective(perspective) &&
    isReleaseDocument(perspective) &&
    perspective.state === 'archived'
    ? perspective
    : undefined
}

/**
 * The variant version the pane displays. Variant versions have opaque ids, so whether a variant
 * document is displayed comes from the resolved target rather than from the id.
 */
export function getDisplayedVariantTarget(
  targetDocumentState: TargetDocumentState,
  displayed: Partial<SanityDocument> | null,
) {
  return targetDocumentState.status === 'ready' &&
    targetDocumentState.variant &&
    displayed?._id &&
    targetDocumentState.targetDocument?._id === displayed._id
    ? targetDocumentState.targetDocument
    : undefined
}

/** Which variant banner applies, if any (see `getVariantBannerCase`). */
export function useVariantBannerCase(): VariantBannerCase {
  const {targetDocumentState, schemaType} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const workspace = useWorkspace()

  return getVariantBannerCase({
    targetDocumentState,
    perspective: isPublishedPerspective(selectedPerspective)
      ? 'published'
      : isDraftPerspective(selectedPerspective)
        ? 'drafts'
        : isScheduledRelease(selectedPerspective)
          ? 'locked-release'
          : 'release',
    hasDrafts: workspace.document.drafts.enabled && !schemaType?.liveEdit,
  })
}

/**
 * Why a new document can't be created in the selected perspective, or `undefined` when it can (or
 * the document already exists).
 */
export function useNewDocumentDestinationReason(): PerspectiveNotWriteableReason | undefined {
  const {editState, schemaType} = useDocumentPane()
  const {selectedPerspective} = usePerspective()
  const workspace = useWorkspace()

  const isSelectedPerspectiveWriteable = isPerspectiveWriteable({
    selectedPerspective,
    isDraftModelEnabled: workspace.document.drafts.enabled,
    schemaType,
  })

  return !isSelectedPerspectiveWriteable.result &&
    mustChooseNewDocumentDestination({isSelectedPerspectiveWriteable, editState})
    ? isSelectedPerspectiveWriteable.reason
    : undefined
}
