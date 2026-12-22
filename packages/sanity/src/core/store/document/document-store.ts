import {type SanityClient} from '@sanity/client'
import {type CurrentUser, type InitialValueResolverContext, type Schema} from '@sanity/types'
import {type ValidationScheduling} from '@sanity/validation/_internal'
import {type Observable, of} from 'rxjs'
import {filter, map} from 'rxjs/operators'

import {type ServerValidationConfig, type WorkspaceClientOptions} from '../../config/types'
import {type LocaleSource} from '../../i18n/types'
import {type DocumentPreviewStore} from '../../preview/documentPreviewStore'
import {createServerValidationRuntime} from '../../serverValidation/createServerValidationRuntime'
import {DEFAULT_STUDIO_CLIENT_OPTIONS} from '../../studioClient'
import {type Template} from '../../templates/types'
import {
  getPublishedId,
  getVersionFromId,
  isDraftId,
  isVersionId,
  getIdPair,
} from '../../util/draftUtils'
import {getDocumentVariantType} from '../../util/getDocumentVariantType'
import {type ValidationStatus} from '../../validation'
import {type HistoryStore} from '../history/createHistoryStore'
import {
  checkoutPair,
  type CommitError,
  type DocumentVersionEvent,
  type Pair,
} from './document-pair/checkoutPair'
import {commitErrorStatus} from './document-pair/commitErrorStatus'
import {consistencyStatus} from './document-pair/consistencyStatus'
import {documentEvents} from './document-pair/documentEvents'
import {editOperations} from './document-pair/editOperations'
import {editState, type EditStateFor} from './document-pair/editState'
import {
  type OperationError,
  operationEvents,
  type OperationSuccess,
} from './document-pair/operationEvents'
import {GUARDED, TARGET_NOT_FOUND_OPERATIONS} from './document-pair/operations/helpers'
import {type OperationsAPI} from './document-pair/operations/types'
import {validation} from './document-pair/validation'
import {type DocumentStoreExtraOptions} from './getPairListener'
import {getInitialValueStream, type InitialValueOptions} from './initialValue/initialValue'
import {type InitialValueMsg} from './initialValue/types'
import {listenQuery, type ListenQueryOptions} from './listenQuery'
import {getPairTargetScopeId, normalizeDocumentPairTarget} from './normalizeDocumentPairTarget'
import {resolveTypeForDocument} from './resolveTypeForDocument'
import {type DocumentPairPermissionsListener, type DocumentPairTarget, type IdPair} from './types'

/**
 * @hidden
 * @beta */
export type QueryParams = Record<string, string | number | boolean | string[]>

function getIdPairFromPublished(publishedId: string, version?: string): IdPair {
  if (version === 'published' || version === 'drafts') {
    throw new Error('Version Id cannot be "published" or "drafts"')
  }
  if (isVersionId(publishedId)) {
    throw new Error('editOpsOf does not expect a version id.')
  }
  if (isDraftId(publishedId)) {
    throw new Error('editOpsOf does not expect a draft id.')
  }

  return getIdPair(publishedId, {version})
}

/**
 * @hidden
 * @beta */
export interface DocumentStore {
  /**
   * Checks out a document (with its published and draft version) for real-time editing.
   * Note that every call to this function will open a new listener to the server.
   * It's recommended to use the helper functions on `pair` below which will re-use a single connection.
   *
   * @internal
   **/
  checkoutPair: (idPair: IdPair) => Pair
  initialValue: (
    opts: InitialValueOptions,
    context: InitialValueResolverContext,
  ) => Observable<InitialValueMsg>
  listenQuery: (
    query: string | {fetch: string; listen: string},
    params: QueryParams,
    options: ListenQueryOptions,
  ) => Observable<any>
  resolveTypeForDocument: (id: string, specifiedType?: string) => Observable<string>

  pair: {
    /** @internal */
    commitErrorStatus: (
      publishedId: string,
      type: string,
      version?: string,
    ) => Observable<CommitError | undefined>
    consistencyStatus: (publishedId: string, type: string, version?: string) => Observable<boolean>
    /** @internal */
    documentEvents: (
      publishedId: string,
      type: string,
      version?: string,
    ) => Observable<DocumentVersionEvent>
    /**
     * @internal
     * `version` accepts either a plain version name (release/bundle) or a
     * {@link DocumentPairTarget}. The guarded target kinds (`unresolved`, `target-missing`) emit
     * a disabled operations API without checking out a pair, so operations can never reach the
     * base draft/published pair while a selected target is unresolved or has no document.
     */
    editOperations: (
      publishedId: string,
      type: string,
      version?: string | DocumentPairTarget,
    ) => Observable<OperationsAPI>
    editState: (publishedId: string, type: string, version?: string) => Observable<EditStateFor>
    operationEvents: (
      publishedId: string,
      type: string,
    ) => Observable<OperationSuccess | OperationError>
    validation: (
      validationTargetId: string,
      type: string,
      /**
       * @deprecated Ignored. Release documents may reference documents in the same release, and
       * every other document requires references to be published, based on `validationTargetId`.
       */
      validatePublishedReferences: boolean,
      options?: {
        /**
         * `immediate` validates without waiting for idle callbacks while a user waits on the
         * result, and speeds up a run already in flight rather than starting it over.
         * Scheduling is shared per document and `listener`: it stays `immediate` until the last
         * immediate subscription with that listener unsubscribes, and idle subscribers on the
         * same stream get those results too. Subscribers with the other listener keep
         * validating in idle time.
         */
        scheduling?: ValidationScheduling
        /**
         * Where the validated document comes from. `global`, the default, follows the document
         * through the document preview store's shared global listener, so it opens no listener
         * of its own, but validates a change only once the server has it. `document` checks out
         * the document pair instead: that opens a listener for the document, and validates local
         * edits as they are made. Use it where the document is edited and the pair is checked out
         * already, like the document pane.
         */
        listener?: DocumentPairPermissionsListener
      },
    ) => Observable<ValidationStatus>
  }
}

/** @internal */
export interface DocumentStoreOptions {
  getClient: (options: WorkspaceClientOptions) => SanityClient
  documentPreviewStore: DocumentPreviewStore
  historyStore: HistoryStore
  schema: Schema
  initialValueTemplates: Template[]
  i18n: LocaleSource
  /**
   * @deprecated Does nothing. Preserved to avoid breaking changes.
   * Will be removed in the next major version.
   */
  serverActionsEnabled?: Observable<boolean>
  extraOptions?: DocumentStoreExtraOptions
  currentUser?: Omit<CurrentUser, 'role'> | null
  serverValidation?: ServerValidationConfig
}

/** @internal */
export function createDocumentStore({
  getClient,
  documentPreviewStore,
  historyStore,
  initialValueTemplates,
  schema,
  i18n,
  extraOptions = {},
  currentUser,
  serverValidation,
}: DocumentStoreOptions): DocumentStore {
  const observeDocumentPairAvailability = documentPreviewStore.observeDocumentPairAvailability

  // Note that we're both passing a shared `client` here which is used by the
  // internal operations, and a `getClient` method that we expose to user-land
  // for things like validations
  const client = getClient(DEFAULT_STUDIO_CLIENT_OPTIONS)

  const {
    onSyncErrorRecovery,
    onReportLatency,
    onSlowCommit,
    onReportMutationPerformance,
    onDocumentRebase,
    onEffectsFallback,
    onCommitCancelled,
    onCommitRetriesEnded,
    onPairTornDownWithPendingMutations,
    onListenerWelcomeTime,
    onListenerResumeTime,
    onListenerResumePayload,
  } = extraOptions
  const ctx = {
    client,
    getClient,
    observeDocumentPairAvailability,
    observeDocument: documentPreviewStore.observeDocument,
    historyStore,
    schema,
    i18n,
    extraOptions,
    currentUser,
    serverValidation:
      serverValidation?.enabled && serverValidation.createWorker
        ? createServerValidationRuntime({
            config: {types: serverValidation.types, createWorker: serverValidation.createWorker},
            observeDocument: documentPreviewStore.observeDocument,
          })
        : undefined,
  }

  return {
    // Public API
    checkoutPair(idPair) {
      return checkoutPair(client, idPair, undefined, {
        onSyncErrorRecovery,
        onReportLatency,
        onSlowCommit,
        onReportMutationPerformance,
        onDocumentRebase,
        onEffectsFallback,
        onCommitCancelled,
        onCommitRetriesEnded,
        onPairTornDownWithPendingMutations,
        onListenerWelcomeTime,
        onListenerResumeTime,
        onListenerResumePayload,
      })
    },
    initialValue(opts, context) {
      return getInitialValueStream(
        schema,
        initialValueTemplates,
        documentPreviewStore,
        opts,
        context,
      )
    },
    listenQuery(query, params, listenQueryOptions) {
      return listenQuery(client, query, params, listenQueryOptions)
    },
    resolveTypeForDocument(id, specifiedType) {
      return resolveTypeForDocument(client, id, specifiedType)
    },
    pair: {
      commitErrorStatus(publishedId, type, version) {
        return commitErrorStatus(
          ctx.client,
          getIdPairFromPublished(publishedId, version),
          type,
          extraOptions,
        )
      },
      consistencyStatus(publishedId, type, version) {
        return consistencyStatus(
          ctx.client,
          getIdPairFromPublished(publishedId, version),
          type,
          extraOptions,
        )
      },
      documentEvents(publishedId, type, version) {
        return documentEvents(
          ctx.client,
          getIdPairFromPublished(publishedId, version),
          type,
          extraOptions,
        )
      },
      editOperations(publishedId, type, version) {
        const target = normalizeDocumentPairTarget(version)

        // Guarded targets never check out a pair. Branching here (before the memoized
        // `editOperations`) also keeps them out of `memoizeKeyGen`, which only keys on
        // `publishedId + versionId` and would collide these with the base pair.
        if (target?.kind === 'unresolved') {
          return of(GUARDED)
        }
        if (target?.kind === 'target-missing') {
          return of(TARGET_NOT_FOUND_OPERATIONS)
        }

        return editOperations(
          ctx,
          getIdPairFromPublished(publishedId, getPairTargetScopeId(target)),
          type,
          target,
        )
      },
      editState(publishedId, type, version) {
        const idPair = getIdPairFromPublished(publishedId, version)

        const edit = editState(ctx, idPair, type)
        return edit
      },
      operationEvents(publishedId, type) {
        return operationEvents({
          client,
          historyStore,
          schema,
          extraOptions,
        }).pipe(
          filter(
            (result) =>
              result.args.idPair.publishedId === publishedId && result.args.typeName === type,
          ),
          map((result): OperationSuccess | OperationError => {
            const {operationName, idPair} = result.args
            return result.type === 'success'
              ? {
                  type: 'success',
                  op: operationName,
                  id: idPair.publishedId,
                  idPair,
                }
              : {
                  type: 'error',
                  op: operationName,
                  id: idPair.publishedId,
                  error: result.error,
                  idPair,
                }
          }),
        )
      },
      validation(validationTargetId, type, _validatePublishedReferences, options) {
        const publishedId = getPublishedId(validationTargetId)
        const idPair = getIdPair(publishedId, {version: getVersionFromId(validationTargetId)})
        const validationTarget = getDocumentVariantType(validationTargetId)
        return validation(
          ctx,
          idPair,
          type,
          validationTarget,
          undefined,
          options?.scheduling,
          options?.listener,
        )
      },
    },
  }
}
