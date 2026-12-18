import {type DocumentBannerDefinition} from './documentBannerDefinition'
import {type DocumentBannerState} from './documentBannerState'

/**
 * The one banner the document pane shows: the first in `banners` whose conditions all hold, or
 * `undefined` when none does.
 */
export function resolveDocumentBanner(
  state: DocumentBannerState,
  banners: readonly DocumentBannerDefinition[],
): DocumentBannerDefinition | undefined {
  return banners.find((banner) => banner.conditions.every((condition) => condition(state)))
}
