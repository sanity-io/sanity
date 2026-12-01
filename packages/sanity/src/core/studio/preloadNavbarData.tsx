import {useEffect} from 'react'
import {filter, type Subscription, take} from 'rxjs'

import {type WorkspaceSummary} from '../config/types'
import {preloadFeatures} from '../hooks/useFeatureEnabled'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../studioClient'
import {useActiveWorkspace} from './activeWorkspaceMatcher/useActiveWorkspace'

/**
 * Sends the `/features` check as soon as the user is signed in. Otherwise it only starts once the
 * plugin providers commit, after the authenticated studio, the workspace source and the plugins
 * have loaded. The request is cached for the session, so the providers read this answer instead
 * of sending their own.
 *
 * @internal
 */
export function preloadNavbarData(workspace: WorkspaceSummary): Subscription {
  return workspace.auth.state
    .pipe(
      filter((state) => state.authenticated),
      take(1),
    )
    .subscribe(({client}) => {
      preloadFeatures({
        projectId: workspace.projectId,
        versionedClient: client.withConfig(DEFAULT_STUDIO_CLIENT_OPTIONS),
      })
    })
}

/**
 * Mount where the tree only renders for a signed-in user, outside the boundary of the lazily
 * loaded authenticated studio; renders nothing.
 *
 * @internal
 */
export function PreloadNavbarData(): null {
  const {activeWorkspace} = useActiveWorkspace()

  useEffect(() => {
    const subscription = preloadNavbarData(activeWorkspace)
    return () => subscription.unsubscribe()
  }, [activeWorkspace])

  return null
}
