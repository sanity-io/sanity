import {
  getOAuthActorState,
  type OAuthActor,
  type OAuthActorState,
  type SanityInstance,
} from '@sanity/sdk'
import {useSanityInstance} from '@sanity/sdk-react'
import {useMemo, useSyncExternalStore} from 'react'

/**
 * The name of the OAuth client an actor id points to. `unknown` covers a deleted or missing
 * client, an id the API cannot name, and a failed lookup. `studio` is a Studio's own client, which
 * makes no app claim.
 *
 * @internal
 */
export type OAuthActorLookup =
  | {actorId: string; status: 'pending'}
  | {actorId: string; status: 'resolved'; displayName: string}
  | {actorId: string; status: 'unknown'}
  | {actorId: string; status: 'studio'}

// `kind` is absent from the SDK type until a release passes it through, so read it untyped.
const isStudioActor = (actor: OAuthActor) => 'kind' in actor && actor.kind === 'studio'

function toLookup(actorId: string, state: OAuthActorState): OAuthActorLookup {
  if (state.status === 'pending') return {actorId, status: 'pending'}
  if (state.status === 'success' && state.data) {
    if (isStudioActor(state.data)) return {actorId, status: 'studio'}
    return {actorId, status: 'resolved', displayName: state.data.displayName}
  }
  return {actorId, status: 'unknown'}
}

const ACTOR_ID_SEPARATOR = ' '

const isSameLookup = (current: OAuthActorLookup, previous: OAuthActorLookup | undefined) =>
  previous?.status === current.status &&
  (current.status === 'resolved' ? current.displayName : undefined) ===
    (previous.status === 'resolved' ? previous.displayName : undefined)

/**
 * One external store over the SDK state source of every actor id. The SDK hands out a new state
 * object whenever any badge subscribes or unsubscribes, so `getSnapshot` compares the lookups and
 * returns the previous array while none changed.
 */
function createOAuthActorsStore(instance: SanityInstance, actorIds: string[]) {
  const sources = actorIds.map((actorId) => ({
    actorId,
    source: getOAuthActorState(instance, actorId),
  }))
  const snapshot = {lookups: [] as OAuthActorLookup[]}

  return {
    subscribe: (onChange: () => void) => {
      const unsubscribers = sources.map(({source}) => source.subscribe(onChange))
      return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
    },
    getSnapshot: (): OAuthActorLookup[] => {
      const lookups = sources.map(({actorId, source}) => toLookup(actorId, source.getCurrent()))
      const unchanged =
        lookups.length === snapshot.lookups.length &&
        lookups.every((lookup, position) => isSameLookup(lookup, snapshot.lookups[position]))
      if (unchanged) return snapshot.lookups
      snapshot.lookups = lookups
      return lookups
    },
  }
}

/**
 * Looks up the names of OAuth clients by actor id, without suspending. Ids requested close
 * together share one batched request, and each id is cached by the SDK.
 *
 * @internal
 */
export function useOAuthActors(actorIds: string[]): OAuthActorLookup[] {
  const instance = useSanityInstance()
  const actorIdsKey = actorIds.join(ACTOR_ID_SEPARATOR)
  const store = useMemo(
    () => createOAuthActorsStore(instance, actorIdsKey.split(ACTOR_ID_SEPARATOR).filter(Boolean)),
    [instance, actorIdsKey],
  )

  return useSyncExternalStore(store.subscribe, store.getSnapshot)
}
