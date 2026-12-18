import {createContext} from 'react'

import type {DocumentBannerDescription} from '../../structure/panes/document/documentPanel/banners/types'

/** @internal */
export const DocumentBannerContext = createContext<DocumentBannerDescription | null>(null)
