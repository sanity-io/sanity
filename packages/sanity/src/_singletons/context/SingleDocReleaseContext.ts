import {createContext} from 'react'

/**
 * @internal
 */
export interface SingleDocReleaseContextValue {
  /**
   * Sets the scheduled draft perspective into the local router params.
   */
  onSetScheduledDraftPerspective: (releaseId: string) => void
}

/**
 * @internal
 * @deprecated No longer provided by the studio: the document pane sets the `scheduledDraft` param
 * through the pane router. To open a scheduled draft, set that param with `setParams` from
 * `usePaneRouter()` in `sanity/structure`, and clear the sticky `perspective` param.
 */
export const SingleDocReleaseContext = createContext<SingleDocReleaseContextValue | null>(null)
