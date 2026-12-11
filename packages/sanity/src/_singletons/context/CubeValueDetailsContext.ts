import {createContext} from 'react'

import type {CubeValueDetails} from '../../core/perspective/navbar/cube/CubeValueDetails'

/**
 * Extra text, and an optional lock, for each value row in the perspective cube.
 *
 * @internal
 */
export const CubeValueDetailsContext = createContext<CubeValueDetails | null>(null)
