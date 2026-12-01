import {type SanityClient} from '@sanity/client'
import {type SanityDocument, type Schema, type SchemaType} from '@sanity/types'
import {useMemo} from 'react'
import {combineLatest, type Observable, of, throwError} from 'rxjs'
import {distinctUntilChanged, map, shareReplay, switchMap} from 'rxjs/operators'

import {useClient} from '../../hooks/useClient'
import {useSchema} from '../../hooks/useSchema'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {createHookFromObservableFactory} from '../../util/createHookFromObservableFactory'
import {getDraftId, getPublishedId, getIdPair} from '../../util/draftUtils'
import {type PartialExcept} from '../../util/PartialExcept'
import {shallowEquals} from '../../util/shallowEquals'
import {useDocumentPreviewStore, useGrantsStore} from '../datastores'
import {snapshotPair} from '../document/document-pair/snapshotPair'
import {type DocumentStoreExtraOptions} from '../document/getPairListener'
import {type DocumentPairPermissionsListener} from '../document/types'
import {memoize} from '../document/utils/createMemoizer'
import {createMemoKey, getClientCredentialSegments} from '../document/utils/memoKey'
import {retryGlobalDocumentLoad} from '../document/utils/retryGlobalDocumentLoad'
import {useCurrentUser} from '../user/hooks'
import {type GrantsStore, type PermissionCheckResult} from './types'

function shareLatestWithRefCount<T>() {
  return shareReplay<T>({bufferSize: 1, refCount: true})
}

function getSchemaType(schema: Schema, typeName: string): SchemaType {
  const type = schema.get(typeName)

  if (!type) {
    throw new Error(`No such schema type: ${typeName}`)
  }

  return type
}

interface PairDocuments {
  draft: SanityDocument | null
  version: SanityDocument | null
  published: SanityDocument | null
}

interface PairPermissionsOptions extends PairDocuments {
  grantsStore: GrantsStore
  permission: DocumentPermission
  liveEdit: boolean
}

function getPairPermissions({
  grantsStore,
  permission,
  draft,
  version,
  published,
  liveEdit,
}: PairPermissionsOptions): Array<[string, Observable<PermissionCheckResult>]> {
  // this was introduced because we ran into a bug where a user with publish
  // access was marked as not allowed to duplicate a document unless it had a
  // draft variant. this would happen in non-live edit cases where the document
  // pair only had a published variant with the draft variant being null.
  //
  // note: this should _not_ be used if the draft and published versions should
  // be considered separately/explicitly in the permissions.
  const effectiveVersion = version || draft || published
  const effectiveVersionType =
    effectiveVersion === version ? version : effectiveVersion === draft ? 'draft' : 'published'

  const {checkDocumentPermission} = grantsStore

  switch (permission) {
    case 'delete': {
      if (liveEdit) {
        return [
          ['delete published document (live-edit)', checkDocumentPermission('update', published)],
        ]
      }

      return [
        ['delete draft document', checkDocumentPermission('update', draft)],
        ['delete published document', checkDocumentPermission('update', published)],
      ]
    }

    case 'discardDraft': {
      if (liveEdit) return []

      return [['delete draft document', checkDocumentPermission('update', draft)]]
    }

    case 'discardVersion': {
      if (liveEdit) return []

      return [['delete version', checkDocumentPermission('update', version || null)]]
    }

    case 'publish': {
      if (liveEdit) return []

      return [
        // precondition
        [
          'update published document at its current state',
          checkDocumentPermission('update', published),
        ],

        // post condition
        ['delete draft document', checkDocumentPermission('update', draft)],
        [
          'create published document from draft',
          checkDocumentPermission('create', draft && {...draft, _id: getPublishedId(draft._id)}),
        ],
      ]
    }

    case 'unpublish': {
      if (liveEdit) return []

      return [
        // precondition
        ['update draft document at its current state', checkDocumentPermission('create', draft)],

        // post condition
        ['delete published document', checkDocumentPermission('update', published)],
        [
          'create draft document from published version',
          checkDocumentPermission(
            'create',
            published && {...published, _id: getDraftId(published._id)},
          ),
        ],
      ]
    }

    case 'update': {
      if (liveEdit) {
        return [
          ['update published document (live-edit)', checkDocumentPermission('update', published)],
        ]
      }

      return [
        [
          `update ${effectiveVersionType} document`,
          checkDocumentPermission('update', effectiveVersion),
        ],
      ]
    }

    case 'duplicate': {
      if (liveEdit) {
        return [
          [
            'create new published document from existing document (live-edit)',
            checkDocumentPermission('create', {...published, _id: 'dummy-id'}),
          ],
        ]
      }

      return [
        [
          `create new draft document from existing ${effectiveVersionType} document`,
          checkDocumentPermission('create', {...effectiveVersion, _id: getDraftId('dummy-id')}),
        ],
      ]
    }

    default: {
      throw new Error(`Could not match permission: ${permission}`)
    }
  }
}

/**
 * The document actions a permission check can cover: delete, discard a draft, discard a version,
 * publish, unpublish, update and duplicate.
 *
 * @public
 */
export type DocumentPermission =
  | 'delete'
  | 'discardDraft'
  | 'discardVersion'
  | 'publish'
  | 'unpublish'
  | 'update'
  | 'duplicate'

/**
 * Options for the document pair permission check.
 *
 * @public
 */
export interface DocumentPairPermissionsOptions {
  client: SanityClient
  schema: Schema
  grantsStore: GrantsStore
  id: string
  type: string
  version?: string
  permission: DocumentPermission
  /**
   * Where the documents the permissions are checked against come from. `global`, the default,
   * follows the draft, published and version documents through the document preview store's
   * shared global listener, so it opens no listener of its own, but sees a change only once the
   * server has it. `document` checks out the document pair instead: that opens a listener for the
   * document, and sees local edits as they are made. Pass `document` where the document is being
   * edited, like the document actions of the document pane.
   */
  listener?: DocumentPairPermissionsListener
  /**
   * Follows a document through the global listener, `unstable_observeDocument` of the document
   * preview store. Required unless `listener` is `document`. `useDocumentPairPermissions` takes it
   * from the studio's document preview store.
   */
  observeDocument?: (id: string) => Observable<SanityDocument | undefined>
  /**
   * Identity of the current user. Included in the memoization key so that an
   * in-place user switch (same project, no reload) does not replay a previous
   * user's grants from the module-level memo cache.
   */
  userId?: string
  /**
   * @deprecated Does nothing. Preserved to avoid breaking changes.
   * Will be removed in the next major version.
   */
  serverActionsEnabled?: Observable<boolean>
  pairListenerOptions?: DocumentStoreExtraOptions
}

/**
 * The observable version of `useDocumentPairPermissions`
 *
 * @see useDocumentPairPermissions
 *
 * @internal
 */
function getDocumentPairPermissionsUncached({
  client,
  grantsStore,
  schema,
  id,
  permission,
  type,
  version: v,
  pairListenerOptions,
  listener = 'global',
  observeDocument,
}: DocumentPairPermissionsOptions): Observable<PermissionCheckResult> {
  // this case was added to fix a crash that would occur if the `schemaType` was
  // omitted from `S.documentList()`
  //
  // see `resolveTypeForDocument` which returns `'*'` if no type is provided
  // https://github.com/sanity-io/sanity/blob/4d49b83a987d5097064d567f75d21b268a410cbf/packages/%40sanity/base/src/datastores/document/resolveTypeForDocument.ts#L7
  if (type === '*') {
    return of({granted: false, reason: 'Type specified was `*`'})
  }

  const liveEdit = Boolean(getSchemaType(schema, type).liveEdit)
  const idPair = getIdPair(id, {version: v})

  let documents$: Observable<PairDocuments>
  if (listener === 'global') {
    if (!observeDocument) {
      return throwError(
        () => new Error('Checking permissions through the global listener needs `observeDocument`'),
      )
    }
    const observe = (documentId: string) =>
      observeDocument(documentId).pipe(
        retryGlobalDocumentLoad(),
        map((document) => document ?? null),
      )
    documents$ = combineLatest([
      observe(idPair.draftId),
      observe(idPair.publishedId),
      idPair.versionId ? observe(idPair.versionId) : of(null),
    ]).pipe(map(([draft, published, version]) => ({draft, published, version})))
  } else {
    documents$ = snapshotPair(client, idPair, type, undefined, pairListenerOptions).pipe(
      switchMap((pair) =>
        combineLatest([
          pair.draft.snapshots$,
          pair.published.snapshots$,
          pair.version?.snapshots$ || of(null),
        ]).pipe(map(([draft, published, version]) => ({draft, published, version}))),
      ),
    )
  }

  return documents$.pipe(
    switchMap(({draft, published, version}) => {
      const pairPermissions = getPairPermissions({
        grantsStore,
        permission,
        draft,
        version,
        published,
        liveEdit,
      }).map(([label, observable]) =>
        observable.pipe(
          map(({granted, reason}) => ({
            granted,
            reason: granted ? '' : `not allowed to ${label}: ${reason}`,
            label,
            permission,
          })),
        ),
      )

      if (!pairPermissions.length) return of({granted: true, reason: ''})

      return combineLatest(pairPermissions).pipe(
        map((permissionResults) => {
          const granted = permissionResults.every((permissionResult) => permissionResult.granted)
          const reason = granted
            ? ''
            : `Unable to ${permission}:\n\t${permissionResults
                .filter((permissionResult) => !permissionResult.granted)
                .map((permissionResult) => permissionResult.reason)
                .join('\n\t')}`

          return {granted, reason}
        }),
      )
    }),
  )
}

export const getDocumentPairPermissions = memoize(
  (options: DocumentPairPermissionsOptions): Observable<PermissionCheckResult> =>
    getDocumentPairPermissionsUncached(options).pipe(
      distinctUntilChanged(shallowEquals),
      shareLatestWithRefCount(),
    ),
  ({
    client,
    schema,
    id,
    type,
    version,
    permission,
    userId,
    listener = 'global',
  }: DocumentPairPermissionsOptions): string => {
    // Keyed by the credential: this captures `client` and issues grants
    // requests through it, so a re-login must build a fresh entry instead of
    // replaying the stale-token client, which would 401 (see
    // getClientCredentialSegments).
    // `liveEdit` is derived from the schema and branches the resulting permission
    // observable, so it must be part of the key: workspaces sharing a
    // project/dataset can define the same `type` with a different `liveEdit`.
    const liveEdit = type === '*' ? false : Boolean(schema.get(type)?.liveEdit)
    // `id` is normalized to its published id because the underlying chain reduces
    // (id, version) to `getIdPair(id, {version})`, a pure function of
    // (getPublishedId(id), version). The raw `version` string is kept as-is;
    // never call getIdPair here (it throws on version 'drafts'|'published').
    // `listener` decides where the documents come from, so each listener gets its own entry.
    return createMemoKey([
      ...getClientCredentialSegments(client),
      getPublishedId(id),
      version,
      userId,
      type,
      permission,
      String(liveEdit),
      listener,
    ])
  },
)

/**
 * Gets document pair permissions based on a document ID and a type.
 *
 * This permissions API is a high-level permissions API that is draft-model
 * aware. In order to determine whether or not the user has the given
 * permission, both the draft and published documents are pulled and run through
 * all of the user's grants. If any pre or post conditions fail a permissions
 * checks, the operations will not be granted.
 *
 * The operations this hook accepts are only relevant to document pairs. E.g.
 * `'create'` is not included as an operation because it's not possible to tell
 * if a document can be created by only using the initial ID and type because an
 * initial template value may not have a matching grant (e.g. locked-document
 * pattern `!locked`). In contrast, the operation `'duplicate'` is supported
 * because the draft value of the document can be live queried and checked for
 * matching grants.
 *
 * Note: for live-edit documents, non-applicable operations (e.g. publish) will
 * return as true.
 *
 * @see useDocumentValuePermissions
 *
 * @internal
 */
export const useDocumentPairPermissionsFromHookFactory = createHookFromObservableFactory(
  getDocumentPairPermissions,
)

/**
 * Returns whether the current user holds a permission on a document, checked across its draft,
 * published and optional version documents.
 *
 * @public
 */
export function useDocumentPairPermissions({
  id,
  type,
  version,
  permission,
  client: overrideClient,
  schema: overrideSchema,
  grantsStore: overrideGrantsStore,
  pairListenerOptions,
  listener = 'global',
}: PartialExcept<
  Omit<DocumentPairPermissionsOptions, 'observeDocument'>,
  'id' | 'type' | 'permission'
>): ReturnType<typeof useDocumentPairPermissionsFromHookFactory> {
  const defaultClient = useClient(DEFAULT_STUDIO_CLIENT_OPTIONS)
  const defaultSchema = useSchema()
  const defaultGrantsStore = useGrantsStore()
  const observeDocument = useDocumentPreviewStore().unstable_observeDocument
  const currentUser = useCurrentUser()

  const client = useMemo(() => overrideClient || defaultClient, [defaultClient, overrideClient])
  const schema = useMemo(() => overrideSchema || defaultSchema, [defaultSchema, overrideSchema])
  const grantsStore = useMemo(
    () => overrideGrantsStore || defaultGrantsStore,
    [defaultGrantsStore, overrideGrantsStore],
  )
  const userId = currentUser?.id

  return useDocumentPairPermissionsFromHookFactory(
    useMemo(
      () => ({
        client,
        schema,
        grantsStore,
        id,
        permission,
        type,
        pairListenerOptions,
        version,
        userId,
        listener,
        observeDocument,
      }),
      [
        client,
        schema,
        grantsStore,
        id,
        permission,
        type,
        pairListenerOptions,
        version,
        userId,
        listener,
        observeDocument,
      ],
    ),
  )
}
