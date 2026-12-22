import {use} from 'react'
import {DiffViewContext} from 'sanity/_singletons'

import {type DiffViewContextValue} from '../types/diffViewContext'

/**
 * The diff view of the document being rendered, or `null` when there is none or it is disabled.
 * Openers of the diff view render nothing when this returns `null`.
 *
 * @internal
 */
export function useDiffView(): DiffViewContextValue | null {
  return use(DiffViewContext) ?? null
}
