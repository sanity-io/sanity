import {use} from 'react'
import {DocumentBannerContext} from 'sanity/_singletons'

import {type ShownDocumentBanner} from './types'

/** The banner the document pane shows, or `null` when it shows none. */
export function useDocumentBanner(): ShownDocumentBanner | null {
  return use(DocumentBannerContext)
}
