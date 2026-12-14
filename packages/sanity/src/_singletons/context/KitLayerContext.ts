import {createContext} from 'react'

import type {LayerContextValue} from '../../kit/overlays/Layer'

/** @internal */
export const KitLayerContext = createContext<LayerContextValue | null>(null)
