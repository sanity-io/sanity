import {type WorkspaceOptions} from '../../config/types'
import {useWorkspace} from '../../studio/workspace'
import {EMPTY_ARRAY} from '../../util/empty'
import {getContributorActors, getHeadActor} from '../events/getContributorActors'
import {type DocumentGroupEvent} from '../events/types'

const NO_ACTORS: Map<string, string[]> = new Map()

const OAUTH_CLIENT_URN_PREFIX = 'urn:io.sanity:oauth-client:'

/**
 * Whether the workspace turned on `beta.actorAttribution`.
 *
 * @internal
 */
export function useActorAttributionEnabled(): boolean {
  return useWorkspace().beta?.actorAttribution?.enabled === true
}

/**
 * The actor id of the workspace's own OAuth client. A Studio signed in with OAuth makes its own
 * edits through that client, and they are not made through an app.
 *
 * @internal
 */
export function getOwnOAuthActor(auth: WorkspaceOptions['auth']): string | undefined {
  const clientId = auth && 'experimental_oauth' in auth ? auth.experimental_oauth?.clientId : ''
  return clientId ? `${OAUTH_CLIENT_URN_PREFIX}${clientId}` : undefined
}

function useOwnOAuthActor(): string | undefined {
  return getOwnOAuthActor(useWorkspace().__internal.options.auth)
}

/**
 * The apps each author of an event made changes through, or none while `beta.actorAttribution`
 * is off or the caller does not show them.
 *
 * @internal
 */
export function useContributorActors(
  event: DocumentGroupEvent,
  shown = true,
): Map<string, string[]> {
  const enabled = useActorAttributionEnabled()
  const ownActor = useOwnOAuthActor()
  return enabled && shown ? getContributorActors(event, ownActor) : NO_ACTORS
}

/**
 * The app behind an event's newest change, as a list of zero or one actor ids, or none while
 * `beta.actorAttribution` is off.
 *
 * @internal
 */
export function useHeadActorIds(event: DocumentGroupEvent | undefined): string[] {
  const enabled = useActorAttributionEnabled()
  const ownActor = useOwnOAuthActor()
  const headActor = enabled && event ? getHeadActor(event) : undefined
  return headActor && headActor !== ownActor ? [headActor] : EMPTY_ARRAY
}
