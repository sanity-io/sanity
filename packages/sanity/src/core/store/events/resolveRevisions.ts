import {isVersionId} from '../../util/draftUtils'
import {type DocumentVariantType} from '../../util/getDocumentVariantType'
import {
  type DocumentGroupEvent,
  isCreateDocumentVersionEvent,
  isEditDocumentVersionEvent,
  isNonSelectableTerminalEvent,
  isPublishDocumentVersionEvent,
} from './types'

/** Index of the event whose id matches `id`, `-1` when not found (or no id given). */
function indexOfEvent(events: DocumentGroupEvent[], id: string | null | undefined): number {
  return events.findIndex((event) => event.id === id)
}

/**
 * Resolves the `rev` search parameter against the loaded events (extracted from
 * `useEventsStore`):
 *
 * - `@lastPublished`: id of the newest publish event, `null` when none.
 * - `@lastEdited`: `revisionId` of the newest edit event; falls through to the raw value if none.
 * - `@release:<releaseId>`: id of the publish event for that release. While unresolved,
 *   `onLoadMore()` is invoked to fetch the next events page (kept being called until the event
 *   appears — no termination if it never does, known issue) and `revisionId` falls through to the
 *   raw `@release:` string (which callers end up passing to the history API — known issue).
 * - `undefined`: latest state; except when the newest event is a publish (its id is used) or a
 *   discard/group-delete (`null`, so the diff uses the live document — discard events are not
 *   selectable in Review Changes).
 * - anything else: used as-is.
 */
export function resolveRevisionId({
  events,
  rev,
  loading,
  onLoadMore,
}: {
  events: DocumentGroupEvent[]
  rev: string | undefined
  loading: boolean
  /** Called when resolving needs events that are not loaded yet (unresolved `@release:` rev). */
  onLoadMore: () => void
}): string | null | undefined {
  if (rev === '@lastPublished') {
    const publishEvent = events.find(isPublishDocumentVersionEvent)
    return publishEvent?.id || null
  }
  if (rev === '@lastEdited') {
    const editEvent = events.find(isEditDocumentVersionEvent)
    if (editEvent) return editEvent.revisionId
  }
  if (rev?.startsWith('@release:')) {
    const releaseId = rev.split(':')[1]
    const releaseEvent = events.find(
      (event) => isPublishDocumentVersionEvent(event) && event.releaseId === releaseId,
    )
    if (releaseEvent) return releaseEvent.id
    if (events.length > 0 && !loading) onLoadMore()
  }

  if (!rev) {
    const [lastEvent] = events

    if (lastEvent) {
      if (isPublishDocumentVersionEvent(lastEvent)) {
        return lastEvent.id
      }
      if (isNonSelectableTerminalEvent(lastEvent)) {
        // A discarded draft's last edit must not become the revision: the pane
        // would keep diffing the thrown-away edits. Null means "live document".
        return null
      }
    }
  }

  return rev
}

/**
 * `since` value standing for the revision a version document was created from (`_system.base`).
 * Its revision belongs to another document, so it never goes in the URL as a raw revision id.
 */
export const VERSION_BASE_SINCE = '@base'

/**
 * Id of the version document's creation event, when `documentId` is a version and the event is
 * loaded. Its revision holds the `_system.base` the version was created from.
 */
export function getVersionCreationEventId({
  documentId,
  events,
}: {
  documentId: string | undefined
  events: DocumentGroupEvent[]
}): string | undefined {
  const isVersionDocument = Boolean(documentId && isVersionId(documentId))
  return isVersionDocument ? events.find(isCreateDocumentVersionEvent)?.id : undefined
}

/**
 * Resolves the `since` search parameter against the loaded events and the resolved revision
 * (pure part of `useEventsStore`); only meaningful with a revision to compare against:
 *
 * - explicit revision id: used as-is.
 * - `@base` on a version document: {@link VERSION_BASE_SINCE}.
 * - `@lastPublished` or `undefined`: the first publish event *older* than the current revision;
 *   falls back to {@link VERSION_BASE_SINCE} for version documents, then to the creation event,
 *   then to the event right after the revision (or the second event when no revision is selected).
 *
 * {@link VERSION_BASE_SINCE} needs the version's creation event loaded and a revision to compare
 * (`revisionId` is `null` for a discarded version); without them `@base` resolves as the default.
 */
export function resolveSinceId({
  events,
  revisionId,
  since,
  documentId,
}: {
  events: DocumentGroupEvent[]
  revisionId: string | null | undefined
  since: string | undefined
  documentId?: string
}): string | null | undefined {
  const canCompareWithVersionBase =
    revisionId !== null && getVersionCreationEventId({documentId, events}) !== undefined
  if (since === VERSION_BASE_SINCE && canCompareWithVersionBase) return VERSION_BASE_SINCE
  const isExplicitSince =
    Boolean(since) && since !== '@lastPublished' && since !== VERSION_BASE_SINCE
  if (isExplicitSince) return since
  if (!events) return null

  const revisionIndex = indexOfEvent(events, revisionId)
  // Skip the revision event and find the next published event
  const lastPublishedId = events.slice(revisionIndex + 1).find(isPublishDocumentVersionEvent)?.id
  if (lastPublishedId) return lastPublishedId

  if (canCompareWithVersionBase) return VERSION_BASE_SINCE

  // If it doesn't have a published event used the creation event as the since.
  const creationEvent = events.find(isCreateDocumentVersionEvent)
  if (creationEvent) return creationEvent.id

  // rev has not been selected, the is seeing the last version of the document, select the event that comes after
  if (!revisionId) return events[1]?.id

  // If the user has selected a revisionId, we should show here the id of the event that is the previous event to the rev selected.
  const revisionEventIndex = indexOfEvent(events, revisionId)
  if (revisionEventIndex === -1) return null

  return events[revisionEventIndex + 1]?.id || null
}

/**
 * Computes the `[since, rev]` pair to write to the URL when the user picks `nextRev` in the
 * timeline: selecting the newest event clears the revision (back to "latest", except for version
 * documents whose newest event is a publish), and whichever side would make the range inverted
 * (since must be older than rev) is cleared.
 */
export function findRangeForRevision(
  nextRev: string,
  {
    events,
    since,
    revisionId,
    documentVariantType,
  }: {
    events: DocumentGroupEvent[]
    since: string | undefined
    revisionId: string | null | undefined
    documentVariantType: DocumentVariantType | undefined
  },
): [since: string | null, rev: string | null] {
  if (!events) return [null, null]
  const revisionIndex = indexOfEvent(events, nextRev)
  if (revisionIndex === 0) {
    // If last event is publish and we are in a version, select that one as the nextRev
    if (documentVariantType === 'version' && isPublishDocumentVersionEvent(events[0])) {
      return [since || null, nextRev]
    }
    // When selecting the first element of the events (latest) the rev is removed.
    return [since || null, null]
  }

  if (!since) {
    // Get the current revision and check if it's older than the next revision, in that case, use that value as the since.
    const currentRevisionIndex = indexOfEvent(events, revisionId)
    if (
      currentRevisionIndex === -1 ||
      revisionIndex === -1 ||
      revisionIndex > currentRevisionIndex
    ) {
      return [null, nextRev]
    }
    return [revisionId || null, nextRev]
  }
  // The version base predates every event of the version, so it stays older than any revision.
  if (since === VERSION_BASE_SINCE) return [since, nextRev]
  const sinceIndex = indexOfEvent(events, since)

  if (sinceIndex === -1 || revisionIndex === -1) return [null, nextRev]
  if (sinceIndex <= revisionIndex) return [null, nextRev]
  return [since, nextRev]
}

/**
 * Computes the `[since, rev]` pair to write to the URL when the user picks `nextSince` in the
 * timeline: without a selected revision only the since is set, and the revision is cleared when
 * the range would be inverted (since must be older than rev). {@link VERSION_BASE_SINCE} is older
 * than every revision.
 */
export function findRangeForSince(
  nextSince: string,
  {
    events,
    rev,
    revisionId,
  }: {
    events: DocumentGroupEvent[]
    rev: string | undefined
    revisionId: string | null | undefined
  },
): [since: string | null, rev: string | null] {
  if (!events) return [null, null]
  if (!rev || !revisionId) return [nextSince, null]
  if (nextSince === VERSION_BASE_SINCE) return [nextSince, revisionId]
  const revisionIndex = indexOfEvent(events, revisionId)
  const sinceIndex = indexOfEvent(events, nextSince)
  if (sinceIndex === -1 || revisionIndex === -1) return [nextSince, null]
  if (sinceIndex <= revisionIndex) return [nextSince, null]
  return [nextSince, revisionId]
}

/**
 * Newest event that isn't a delete — used to restore deleted documents.
 */
export function getLastNonDeletedRevId(events: DocumentGroupEvent[]): string | null {
  return events.find((event) => !isNonSelectableTerminalEvent(event))?.id || null
}
