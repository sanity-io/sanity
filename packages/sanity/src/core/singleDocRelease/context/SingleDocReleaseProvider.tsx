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
 * @deprecated No longer mounted by the studio: `useSingleDocRelease` sets the `scheduledDraft`
 * param through the pane router. Remove the provider; a mounted one still overrides that.
 */
export function SingleDocReleaseProvider({
  children,
  onSetScheduledDraftPerspective,
}: SingleDocReleaseProviderProps) {
  const value = {onSetScheduledDraftPerspective}
  // oxlint-disable-next-line typescript/no-deprecated -- the provider still serves callers that mount it
  return <SingleDocReleaseContext value={value}>{children}</SingleDocReleaseContext>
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
  // oxlint-disable-next-line typescript/no-deprecated -- a mounted provider still wins over the pane router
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
