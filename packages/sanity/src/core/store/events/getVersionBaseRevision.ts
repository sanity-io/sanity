import {type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'
import get from 'lodash-es/get.js'
import {map, type Observable, of, switchMap} from 'rxjs'

import {getDocumentAtRevision} from './getDocumentAtRevision'
import {type EventsStoreRevision} from './types'

interface VersionBase {
  id: string
  rev: string
}

/** The revision a version document was created from, read from `_system.base`. */
export function readVersionBase(document: SanityDocument | null | undefined): VersionBase | null {
  const id: unknown = get(document, ['_system', 'base', 'id'])
  const rev: unknown = get(document, ['_system', 'base', 'rev'])
  return typeof id === 'string' && typeof rev === 'string' ? {id, rev} : null
}

/**
 * Swaps a version's creation revision for the `_system.base` revision it was created from, tagged
 * with that document's id. Falls back to the creation revision when the version has no base or the
 * base revision can't be fetched.
 */
export function getVersionBaseRevision({
  client,
  creationRevision$,
}: {
  client: SanityClient
  creationRevision$: Observable<EventsStoreRevision | null>
}): Observable<EventsStoreRevision | null> {
  return creationRevision$.pipe(
    switchMap((creationRevision) => {
      const base = readVersionBase(creationRevision?.document)
      if (creationRevision === null || base === null) return of(creationRevision)

      return getDocumentAtRevision({client, documentId: base.id, revisionId: base.rev}).pipe(
        map((baseRevision) => {
          if (baseRevision?.document) {
            return {
              loading: false,
              document: baseRevision.document,
              revisionId: base.rev,
              documentId: base.id,
            }
          }
          return baseRevision?.loading ? {...creationRevision, loading: true} : creationRevision
        }),
      )
    }),
  )
}
