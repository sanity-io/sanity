import {useContext} from 'react'
import {EnhancedObjectDialogContext} from 'sanity/_singletons'

/**
 * @internal
 */
export interface EnhancedObjectDialogContextValue {
  /**
   * A boolean indicating whether tree editing is enabled
   */
  enabled: boolean
  /**
   * A boolean indicating whether legacy editing is enabled - meaning that it will use the old modal based editing experience
   */
  legacyEditing: boolean
}

/**
 * @internal
 * @deprecated This hook is no longer used and will be removed in a future release as we make the enhanced object dialog the default. Studio v7 moves this to `sanity/_dangerously_use_private_internals_that_do_not_follow_semver/lazy`.
 */
export function useEnhancedObjectDialog(): EnhancedObjectDialogContextValue {
  // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
  return useContext(EnhancedObjectDialogContext)
}
