import {type DocumentGroupEvent, isEditDocumentVersionEvent} from './types'

interface AttributedChange {
  author: string
  actor: string
}

const hasActor = <Change extends {actor?: string}>(
  change: Change,
): change is Change & {actor: string} => typeof change.actor === 'string'

function getAttributedChanges(event: DocumentGroupEvent): AttributedChange[] {
  if (isEditDocumentVersionEvent(event)) {
    return event.transactions.filter(hasActor)
  }
  return [event].filter(hasActor)
}

/**
 * The distinct OAuth clients each author of an event made changes through, newest first. Authors
 * whose changes carry no actor are left out, and so is `ignoredActor`.
 *
 * @internal
 */
export function getContributorActors(
  event: DocumentGroupEvent,
  ignoredActor?: string,
): Map<string, string[]> {
  return getAttributedChanges(event)
    .filter(({actor}) => actor !== ignoredActor)
    .reduce((actorsByAuthor, {author, actor}) => {
      const actors = actorsByAuthor.get(author) ?? []
      return actors.includes(actor)
        ? actorsByAuthor
        : actorsByAuthor.set(author, [...actors, actor])
    }, new Map<string, string[]>())
}

/**
 * The OAuth client of an event's newest change: the head transaction of an edit group, which is
 * by `event.author`, or the event itself otherwise.
 *
 * @internal
 */
export function getHeadActor(event: DocumentGroupEvent): string | undefined {
  return isEditDocumentVersionEvent(event) ? event.transactions[0]?.actor : event.actor
}
