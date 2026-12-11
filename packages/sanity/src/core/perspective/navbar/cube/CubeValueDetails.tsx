import {type ReactNode, use, useMemo} from 'react'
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
  /**
   * Release rows only: the heading the row is listed under, for example "Campaign" or "Bundle". Rows without one are
   * listed first, with no heading.
   */
  group?: string
  /**
   * Definition rows only: the value is not listed in the cube, for example a definition a release owns. A column with
   * no visible value is not drawn.
   */
  hidden?: boolean
}

/**
 * Gives the details for a variant definition id or a release id, or `undefined` for none.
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
  // Providers compose: the nearest one answers first, and an outer one answers what it leaves out. So a localization
  // plugin (locale rows) and a releases plugin (release rows) can both add details.
  const parent = use(CubeValueDetailsContext)
  const {value} = props
  const composed = useMemo<CubeValueDetails>(
    () => (parent ? (id) => value(id) ?? parent(id) : value),
    [parent, value],
  )
  return (
    <CubeValueDetailsContext.Provider value={composed}>
      {props.children}
    </CubeValueDetailsContext.Provider>
  )
}

/** @internal */
export function useCubeValueDetails(): CubeValueDetails | null {
  return use(CubeValueDetailsContext)
}
