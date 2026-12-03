import {type ReactNode, use} from 'react'
import {SourceContext} from 'sanity/_singletons'

import {type Source} from '../config/types'

/** @internal */
export type SourceProviderProps = {source: Source; children?: ReactNode}

/** @internal */
export function SourceProvider({children, source}: SourceProviderProps) {
  return <SourceContext.Provider value={source}>{children}</SourceContext.Provider>
}

/**
 * @internal
 * @deprecated INTERNAL USE ONLY
 */
export function useSource(): Source {
  const source = use(SourceContext)
  if (!source) throw new Error('Could not find `source` context')
  return source
}
