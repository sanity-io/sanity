import {use, useCallback, useLayoutEffect, useMemo, useRef} from 'react'
import {
  PaneRouterContext,
  SingleDocReleaseContext,
  type SingleDocReleaseContextValue,
} from 'sanity/_singletons'

interface SingleDocReleaseProviderProps {
  children: React.ReactNode
  onSetScheduledDraftPerspective: (releaseId: string) => void
}

/**
 * Provider for the single doc release context.
 * @internal
 */
export function SingleDocReleaseProvider({
  children,
  onSetScheduledDraftPerspective,
}: SingleDocReleaseProviderProps) {
  return (
    <SingleDocReleaseContext.Provider value={{onSetScheduledDraftPerspective}}>
      {children}
    </SingleDocReleaseContext.Provider>
  )
}

/**
 * Hook to get the single doc release context.
 *
 * Without a `SingleDocReleaseProvider`, it sets the `scheduledDraft` param of the enclosing pane
 * router, and does nothing outside a pane router.
 *
 * @internal
 */
export function useSingleDocRelease(): SingleDocReleaseContextValue {
  const context = use(SingleDocReleaseContext)
  const {params, setParams} = use(PaneRouterContext)
  const paramsRef = useRef(params)

  useLayoutEffect(() => {
    paramsRef.current = params
  }, [params])

  const handleSetScheduledDraftPerspective = useCallback(
    (releaseId: string) => {
      try {
        // The sticky `perspective` param is cleared too: the user may be coming from another
        // perspective, such as a release, and that param would win over the scheduled draft.
        setParams({...paramsRef.current, scheduledDraft: releaseId}, {perspective: ''})
      } catch {
        // Outside a pane router there is no param to set, and the default `PaneRouterContext`
        // value throws from `setParams`.
      }
    },
    [setParams],
  )

  const paneRouterContext = useMemo(
    () => ({onSetScheduledDraftPerspective: handleSetScheduledDraftPerspective}),
    [handleSetScheduledDraftPerspective],
  )

  return context ?? paneRouterContext
}
