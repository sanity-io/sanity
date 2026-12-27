import {useCallback, useLayoutEffect, useMemo, useSyncExternalStore} from 'react'

import {getPublishedId} from '../../util/draftUtils'

interface Claim {
  documentId: string
}

// Every mounted diff view layout reads the same URL, so with several documents on screen (a
// reference opened next to its document, split panes) each would open the dialog and log its
// telemetry. The claims, in mount order, decide which one does.
const claims = new Set<Claim>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function notify() {
  for (const listener of listeners) listener()
}

/**
 * The layout of the compared document owns the comparison, or the first one mounted when no
 * compared document is on screen.
 */
function isOwner(claim: Claim, previousDocumentId: string | undefined): boolean {
  if (typeof previousDocumentId === 'undefined') return false

  const comparedId = getPublishedId(previousDocumentId)
  let owner: Claim | undefined
  for (const candidate of claims) {
    if (candidate.documentId === comparedId) {
      owner = candidate
      break
    }
    owner ??= candidate
  }

  return owner === claim
}

/**
 * Registers this document's diff view layout. `isOwnerOf` returns whether it owns a comparison,
 * given its previous document. `isTelemetryOwner` returns whether it logs the diff view's
 * telemetry: the first layout mounted does, and it stays the logger while it is mounted, so a
 * compared document that mounts later takes over the dialog without the entry being logged again.
 * Both answer from the layouts mounted when they are called, so effects can call them in the
 * commit that mounts the layout. Render with `useIsDiffViewOwner` instead.
 *
 * @internal
 */
export function useDiffViewOwnership(documentId: string): {
  isOwnerOf: (previousDocumentId: string | undefined) => boolean
  isTelemetryOwner: () => boolean
} {
  const claim = useMemo<Claim>(() => ({documentId}), [documentId])

  useLayoutEffect(() => {
    claims.add(claim)
    notify()
    return () => {
      claims.delete(claim)
      notify()
    }
  }, [claim])

  return useMemo(
    () => ({
      isOwnerOf: (previousDocumentId: string | undefined) => isOwner(claim, previousDocumentId),
      isTelemetryOwner: () => claims.values().next().value === claim,
    }),
    [claim],
  )
}

/**
 * Whether the layout owns the comparison whose previous document is given, re-rendering when
 * layouts mount or unmount.
 *
 * @internal
 */
export function useIsDiffViewOwner(
  isOwnerOf: (previousDocumentId: string | undefined) => boolean,
  previousDocumentId: string | undefined,
): boolean {
  const getSnapshot = useCallback(
    () => isOwnerOf(previousDocumentId),
    [isOwnerOf, previousDocumentId],
  )
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
