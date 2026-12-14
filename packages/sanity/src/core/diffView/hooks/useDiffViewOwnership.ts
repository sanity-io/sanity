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
 * Registers this document's diff view layout, and returns whether it owns a comparison, given its
 * previous document. The answer comes from the layouts mounted when it is called, so effects can
 * call it in the commit that mounts the layout. Render with `useIsDiffViewOwner` instead.
 *
 * @internal
 */
export function useDiffViewOwnership(
  documentId: string,
): (previousDocumentId: string | undefined) => boolean {
  const claim = useMemo<Claim>(() => ({documentId}), [documentId])

  useLayoutEffect(() => {
    claims.add(claim)
    notify()
    return () => {
      claims.delete(claim)
      notify()
    }
  }, [claim])

  return useCallback((previousDocumentId) => isOwner(claim, previousDocumentId), [claim])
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
