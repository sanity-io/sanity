import {type Subscription, take} from 'rxjs'

import {type WorkspaceSummary} from '../config/types'
import {isStandaloneAuthStore} from '../store/auth/legacy/createLegacyAuthStore'
import {createCommonBasePathRegex} from './activeWorkspaceMatcher/createCommonBasePathRegex'
import {matchWorkspace} from './activeWorkspaceMatcher/matchWorkspace'
import {normalizedWorkspaces} from './activeWorkspaceMatcher/useNormalizedWorkspaces'

const NO_AUTH_STATES = {}

/**
 * Starts the `/users/me` probe of the workspace `pathname` resolves to, so it runs while React
 * renders the tree down to the auth boundary instead of starting once the boundary has mounted.
 * Signed-in and signed-out visits send this request either way, and the auth state is shared, so
 * the boundary reads this answer instead of sending its own.
 *
 * Only the studio's own legacy stores are probed: subscribing to a custom store or an OAuth store
 * may do more than send a request. Nothing is probed when the workspace depends on the user's
 * auth state to be matched (a `hidden` callback), since the matcher subscribes to those itself.
 *
 * Returns the subscription that keeps the probe running until it has answered.
 *
 * @internal
 */
export function preloadAuthState(
  workspaces: WorkspaceSummary[],
  pathname: string,
): Subscription | undefined {
  const normalized = normalizedWorkspaces(workspaces)
  const result = matchWorkspace({
    workspaces: normalized,
    pathname,
    basePathRegex: createCommonBasePathRegex(normalized),
    workspaceAuthStates: NO_AUTH_STATES,
  })

  let workspace: WorkspaceSummary | undefined
  switch (result.type) {
    case 'match':
      workspace = result.workspace
      break
    case 'redirect':
      workspace = normalized.find(({basePath}) => basePath === result.pathname)?.workspace
      break
    case 'loading':
    case 'not-found':
      return undefined
    default: {
      const unknownResult: never = result
      throw new Error(`Unknown match result: ${JSON.stringify(unknownResult)}`)
    }
  }
  if (!workspace || !isStandaloneAuthStore(workspace.auth)) return undefined

  // An error reaches the auth boundary through its own subscription.
  return workspace.auth.state.pipe(take(1)).subscribe({error: () => {}})
}
