import {use, useMemo} from 'react'
import {
  SingleDocReleaseEnabledContext,
  type SingleDocReleaseEnabledContextValue,
} from 'sanity/_singletons'

import {useFeatureEnabled, FEATURES} from '../../hooks/useFeatureEnabled'
import {useScheduledDraftsEnabled} from '../hooks/useScheduledDraftsEnabled'

interface SingleDocReleaseEnabledProviderProps {
  children: React.ReactNode
}

/**
 * @internal
 */

export function SingleDocReleaseEnabledProvider({children}: SingleDocReleaseEnabledProviderProps) {
  const {enabled: featureEnabled, isLoading, error} = useFeatureEnabled(FEATURES.singleDocRelease)
  // The default plugins already leave this plugin out of a workspace that turns scheduled drafts
  // off (see `getDefaultPluginsOptions`); the resolved flag is checked again as a guard
  const isWorkspaceEnabled = useScheduledDraftsEnabled()

  const value: SingleDocReleaseEnabledContextValue = useMemo(() => {
    if (!isWorkspaceEnabled || isLoading || error) {
      return {
        enabled: false,
        mode: null,
      }
    }

    return {
      enabled: true,
      mode: featureEnabled ? 'default' : 'upsell',
    }
  }, [featureEnabled, isLoading, isWorkspaceEnabled, error])

  return (
    <SingleDocReleaseEnabledContext.Provider value={value}>
      {children}
    </SingleDocReleaseEnabledContext.Provider>
  )
}

/**
 * Hook to check if single doc release is enabled for the current workspace
 * @internal
 */
export function useSingleDocReleaseEnabled(): SingleDocReleaseEnabledContextValue {
  const context = use(SingleDocReleaseEnabledContext)
  return context
}
