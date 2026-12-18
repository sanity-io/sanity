import {Banner} from './Banner'
import {type DocumentBannerDescription} from './types'
import {useDocumentBanner} from './useDocumentBanner'

/** Renders a banner from its description. */
export function DocumentBannerView({banner}: {banner: DocumentBannerDescription | null}) {
  if (!banner) return null
  const {id, testId, addsToRelease: _addsToRelease, ...props} = banner
  // Keyed by banner, so another banner taking over starts from a fresh banner, state included.
  return <Banner key={id} {...props} data-testid={testId} />
}

/** The document pane's banner, as decided by `DocumentBannerProvider`. */
export function DocumentBanner() {
  return <DocumentBannerView banner={useDocumentBanner()} />
}
