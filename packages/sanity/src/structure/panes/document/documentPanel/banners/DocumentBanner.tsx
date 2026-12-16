import {documentBannerRegistry} from './documentBannerRegistry'
import {resolveDocumentBanner} from './resolveDocumentBanner'
import {useDocumentBannerState} from './useDocumentBannerState'

/** The document pane's one banner, if any: the first in the registry whose conditions hold. */
export function DocumentBanner({isFormView}: {isFormView: boolean}) {
  const state = useDocumentBannerState({isFormView})
  const banner = resolveDocumentBanner(state, documentBannerRegistry)
  return banner ? banner.render(state) : null
}
