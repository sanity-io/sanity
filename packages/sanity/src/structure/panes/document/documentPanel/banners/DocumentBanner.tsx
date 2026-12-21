import {Banner} from '../../../../../document-editor/banners/Banner'
import {type DocumentBannerDescription} from '../../../../../document-editor/banners/types'
import {useDocumentBanner} from '../../../../../document-editor/banners/useDocumentBanner'

/** Renders a banner from its description. */
export function DocumentBannerView({banner}: {banner: DocumentBannerDescription | null}) {
  if (!banner) return null
  const {testId, ...props} = banner
  return <Banner {...props} data-testid={testId} />
}

/** The document pane's banner, as decided by `DocumentBannerProvider`. */
export function DocumentBanner() {
  const banner = useDocumentBanner()
  if (!banner) return null
  const {id, ...description} = banner
  // Keyed by banner, so another banner taking over starts from a fresh banner, state included.
  return <DocumentBannerView key={id} banner={description} />
}
