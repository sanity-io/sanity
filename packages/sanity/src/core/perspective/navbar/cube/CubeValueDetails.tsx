import {type ReactNode, use} from 'react'
import {CubeValueDetailsContext} from 'sanity/_singletons'

/**
 * What a plugin can add to one value row of the perspective cube.
 *
 * @internal
 */
export interface CubeValueDetail {
  /** Short text on the right of the row, for example "10 of 18 · 56%". */
  detail?: string
  /** A locked value is shown dimmed and can't be picked. */
  locked?: boolean
  /** Why the value is locked. Shown as the row's tooltip. */
  reason?: string
}

/**
 * Gives the details for a variant definition id, or `undefined` for none.
 *
 * @internal
 */
export type CubeValueDetails = (definitionId: string) => CubeValueDetail | undefined

/**
 * Lets a plugin (for example a localization tool) add coverage text and plan locks to the value
 * rows of the perspective cube. The cube works the same without it.
 *
 * @internal
 */
export function CubeValueDetailsProvider(props: {
  children: ReactNode
  value: CubeValueDetails
}): React.JSX.Element {
  return (
    <CubeValueDetailsContext.Provider value={props.value}>
      {props.children}
    </CubeValueDetailsContext.Provider>
  )
}

/** @internal */
export function useCubeValueDetails(): CubeValueDetails | null {
  return use(CubeValueDetailsContext)
}
