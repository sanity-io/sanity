import {useCallback} from 'react'
import {useRouter} from 'sanity/router'

import {EMPTY_PARAMS} from '../constants'
import {usePaneRouter} from './usePaneRouter'

/**
 * Replaces the pane's params without adding a history entry, so Back does not bring the old ones
 * back. Structure keeps the params in the URL, so the URL is replaced. A pane whose params are not
 * in the URL (the standalone `DocumentEditor`) builds the same path for any params, so they are set
 * on the pane router instead.
 *
 * @internal
 */
export function useReplacePaneParams(): (nextParams: Record<string, string | undefined>) => void {
  const {params = EMPTY_PARAMS, createPathWithParams, setParams} = usePaneRouter()
  const {navigateUrl} = useRouter()

  return useCallback(
    (nextParams) => {
      const path = createPathWithParams(nextParams)
      if (path === createPathWithParams(params)) {
        setParams(nextParams)
        return
      }
      navigateUrl({path, replace: true})
    },
    [createPathWithParams, navigateUrl, params, setParams],
  )
}
