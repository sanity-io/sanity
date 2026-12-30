import {createContext} from 'react'

import type {ShownDocumentBanner} from '../../structure/panes/document/documentPanel/banners/types'

/** @internal */
export const DocumentBannerContext = createContext<ShownDocumentBanner | null>(null)
