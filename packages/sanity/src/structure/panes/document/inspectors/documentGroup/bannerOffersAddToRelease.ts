import {type TargetPerspective} from '../../../../../core/perspective/types'
import {isSystemBundle} from '../../../../../core/util/draftUtils'
import {isScheduledRelease} from '../../documentPanel/banners/bannerConditions'
import {type DocumentBannerId} from '../../documentPanel/banners/types'

/**
 * Whether the pane's banner offers Add to release. Only the not-in-release and not-in-variant
 * banners do, and only in a release that is open for edits. While one does, Add to release is the
 * view's one filled button, and the document inventory's Create variant steps down.
 */
export function bannerOffersAddToRelease(
  bannerId: DocumentBannerId | undefined,
  selectedPerspective: TargetPerspective,
): boolean {
  return (
    (bannerId === 'document-not-in-release' || bannerId === 'document-not-in-variant') &&
    !isSystemBundle(selectedPerspective) &&
    !isScheduledRelease(selectedPerspective)
  )
}
