import {type SanityClient} from '@sanity/client'
import {
  isGlobalDocumentReference,
  isReference,
  type SanityDocument,
  type Schema,
  type ValidationMarker,
  type CurrentUser,
} from '@sanity/types'
import {withReleaseReferences} from '@sanity/validation'
import {evaluateDocumentObservable, type ValidationScheduling} from '@sanity/validation/_internal'
import {reduce as reduceJSON} from 'json-reduce'
import {
  asyncScheduler,
  type BehaviorSubject,
  combineLatest,
  concat,
  defer,
  firstValueFrom,
  type Observable,
  of,
  Subject,
  type Subscription,
  throwError,
} from 'rxjs'
import {exhaustMapWithTrailing} from 'rxjs-exhaustmap-with-trailing'
import {catchError, finalize, map, scan, shareReplay, tap, throttleTime} from 'rxjs/operators'

import {type WorkspaceClientOptions} from '../config/types'
import {type LocaleSource} from '../i18n/types'
import {type DocumentPreviewStore} from '../preview/documentPreviewStore'
import {getPublishedId, getVersionFromId, getVersionId} from '../util/draftUtils'
import {getDocumentVersionVariantId} from '../util/getDocumentVersionVariant'

/**
 * @hidden
 * @beta */
export interface ValidationStatus {
  isValidating: boolean
  validation: ValidationMarker[]
  revision?: string
}

const INITIAL_VALIDATION_STATUS: ValidationStatus = {
  isValidating: true,
  validation: [],
}

function findReferenceIds(obj: any): Set<string> {
  return reduceJSON(
    obj,
    (acc, node) => {
      if (isReference(node) && !isGlobalDocumentReference(node)) {
        acc.add(node._ref)
      }
      return acc
    },
    new Set<string>(),
  )
}

const EMPTY_VALIDATION: ValidationMarker[] = []

interface DocumentExistence {
  exists: boolean
  unpublished: boolean
}

/**
 * Listens to the published document and, for release documents, its version in the same release.
 * Emits an entry per document ID so `withReleaseReferences` can decide what the reference resolves to.
 */
const listenDocumentExistence = (
  observeDocumentAvailability: DocumentPreviewStore['observeDocumentPairAvailability'],
  id: string,
  releaseName: string | undefined,
): Observable<[string, DocumentExistence][]> =>
  observeDocumentAvailability(id, {version: releaseName}).pipe(
    map(({published, version}) => {
      const entries: [string, DocumentExistence][] = [
        [id, {exists: published.available, unpublished: false}],
      ]
      if (releaseName && version) {
        const unpublished = version.reason === 'VERSION_DELETED'
        entries.push([
          getVersionId(id, releaseName),
          {exists: version.available || unpublished, unpublished},
        ])
      }
      return entries
    }),
  )

// throttle delay for referenced document updates (i.e. time between responding to changes in referenced documents)
const REF_UPDATE_DELAY = 1000

function shareLatestWithRefCount<T>() {
  return shareReplay<T>({bufferSize: 1, refCount: true})
}

const MISSING_EXISTENCE: DocumentExistence = {exists: false, unpublished: false}
// Lookups for references the document no longer has belong to a run that is already superseded
const SUPERSEDED_EXISTENCE: DocumentExistence = {exists: true, unpublished: false}

function getReleaseName(document: SanityDocument | null | undefined): string | undefined {
  return getDocumentVersionVariantId(document) ? undefined : getVersionFromId(document?._id || '')
}

function makeKey(releaseName: string | undefined, id: string): string {
  return `${releaseName ?? ''}\0${id}`
}

/**
 * @internal
 * Takes an observable of a document and validates it, including any references in the document.
 *
 * `scheduling` paces every run (see `ValidationScheduling`), `idle` when omitted. It can change
 * while a run is in flight, and that run follows it: a switch to `immediate` speeds it up rather
 * than starting it over.
 * */
export function validateDocumentWithReferences(
  ctx: {
    getClient: (options: WorkspaceClientOptions) => SanityClient
    observeDocumentPairAvailability: DocumentPreviewStore['observeDocumentPairAvailability']
    schema: Schema
    i18n: LocaleSource
    currentUser?: Omit<CurrentUser, 'role'> | null
  },
  document$: Observable<SanityDocument | null | undefined>,
  scheduling?: BehaviorSubject<ValidationScheduling>,
): Observable<ValidationStatus> {
  return defer(() => {
    const subscriptions = new Map<string, {subscription: Subscription; entryKeys: string[]}>()
    const pairStreams = new Map<string, Observable<[string, DocumentExistence][]>>()
    const latestByEntryKey = new Map<string, DocumentExistence>()
    const versionToRefId = new Map<string, string>()
    const updates$ = new Subject<void>()
    let hasStreamError = false

    function clearTrackedKey(key: string) {
      const tracked = subscriptions.get(key)
      if (tracked) {
        tracked.subscription.unsubscribe()
        subscriptions.delete(key)
        for (const entryKey of tracked.entryKeys) {
          if (!versionToRefId.has(entryKey)) {
            latestByEntryKey.delete(entryKey)
          }
        }
      }
      pairStreams.delete(key)
    }

    function subscribeRef(refId: string, releaseName: string | undefined) {
      const key = makeKey(releaseName, refId)
      const entryKeys = releaseName
        ? [key, makeKey(releaseName, getVersionId(refId, releaseName))]
        : [key]

      const stream$ = listenDocumentExistence(
        ctx.observeDocumentPairAvailability,
        refId,
        releaseName,
      ).pipe(
        tap((entries) => {
          // In-flight lookups can keep a dropped stream alive, so its late emissions must not touch the cache
          if (pairStreams.get(key) !== stream$) return
          let didChange = false
          for (const [entryId, value] of entries) {
            const entryKey = makeKey(releaseName, entryId)
            const prev = latestByEntryKey.get(entryKey)
            latestByEntryKey.set(entryKey, value)
            if (
              prev !== undefined &&
              (prev.exists !== value.exists || prev.unpublished !== value.unpublished)
            ) {
              didChange = true
            }
          }
          if (didChange) {
            updates$.next()
          }
        }),
        shareReplay({bufferSize: 1, refCount: true}),
      )

      pairStreams.set(key, stream$)

      const subscription = stream$.subscribe({
        error(err) {
          if (pairStreams.get(key) === stream$) {
            hasStreamError = true
            updates$.error(err)
          }
        },
      })

      if (!subscription.closed) {
        subscriptions.set(key, {subscription, entryKeys})
      }
    }

    function syncReferences(document: SanityDocument | null | undefined) {
      const releaseName = getReleaseName(document)
      const nextIds = findReferenceIds(document)
      const nextKeys = new Set<string>()
      versionToRefId.clear()

      for (const refId of nextIds) {
        const key = makeKey(releaseName, refId)
        nextKeys.add(key)
        if (releaseName) {
          versionToRefId.set(makeKey(releaseName, getVersionId(refId, releaseName)), refId)
        }
      }

      for (const existingKey of subscriptions.keys()) {
        if (!nextKeys.has(existingKey)) {
          clearTrackedKey(existingKey)
        }
      }

      for (const refId of nextIds) {
        const key = makeKey(releaseName, refId)
        if (!subscriptions.has(key)) {
          subscribeRef(refId, releaseName)
        }
      }
    }

    function getDocumentExistence(
      id: string,
      releaseName: string | undefined,
    ): Promise<DocumentExistence> {
      const entryKey = makeKey(releaseName, id)
      const cached = latestByEntryKey.get(entryKey)
      if (cached !== undefined) {
        return Promise.resolve(cached)
      }

      const refId =
        (releaseName ? versionToRefId.get(entryKey) : undefined) ??
        (releaseName && getVersionFromId(id) === releaseName ? getPublishedId(id) : id)
      const key = makeKey(releaseName, refId)
      const stream$ = pairStreams.get(key)
      if (!stream$) {
        return Promise.resolve(SUPERSEDED_EXISTENCE)
      }

      return firstValueFrom(
        stream$.pipe(
          map(
            (entries) => entries.findLast(([entryId]) => entryId === id)?.[1] ?? MISSING_EXISTENCE,
          ),
          catchError((err) =>
            pairStreams.get(key) === stream$ || hasStreamError
              ? throwError(() => err)
              : of(SUPERSEDED_EXISTENCE),
          ),
        ),
        {defaultValue: MISSING_EXISTENCE},
      )
    }

    function dispose() {
      for (const key of [...subscriptions.keys()]) {
        clearTrackedKey(key)
      }
      pairStreams.clear()
      latestByEntryKey.clear()
      versionToRefId.clear()
      updates$.complete()
    }

    const syncedDocument$ = document$.pipe(
      tap((document) => syncReferences(document)),
      shareReplay({bufferSize: 1, refCount: true}),
    )

    // Provided to individual validation functions to support using existence of a weakly referenced document
    // as part of the validation rule (used by references in place)
    const getDocumentExists = (document: SanityDocument) => {
      const releaseName = getReleaseName(document)
      return withReleaseReferences({
        document,
        getDocumentExists: ({id}) =>
          getDocumentExistence(id, releaseName).then(({exists}) => exists),
        isUnpublished: ({id}) =>
          getDocumentExistence(id, releaseName).then(({unpublished}) => unpublished),
      })
    }

    const referenceDocumentUpdates$ = updates$.pipe(
      throttleTime(REF_UPDATE_DELAY, asyncScheduler, {leading: true, trailing: true}),
    )

    return combineLatest([syncedDocument$, concat(of(null), referenceDocumentUpdates$)]).pipe(
      map(([document]) => document),
      exhaustMapWithTrailing((document) => {
        return defer(() => {
          if (!document?._type) {
            return of({validation: EMPTY_VALIDATION, isValidating: false})
          }
          return concat(
            of({isValidating: true, revision: document._rev}),
            evaluateDocumentObservable({
              document,
              getClient: ctx.getClient,
              getDocumentExists: getDocumentExists(document),
              i18n: ctx.i18n,
              schema: ctx.schema,
              environment: 'studio',
              currentUser: ctx.currentUser,
              scheduling,
            }).pipe(map((result) => ({validation: result.markers, isValidating: false}))),
          )
        })
      }),
      scan((acc, next) => ({...acc, ...next}), INITIAL_VALIDATION_STATUS),
      finalize(() => dispose()),
    )
  }).pipe(shareLatestWithRefCount())
}
