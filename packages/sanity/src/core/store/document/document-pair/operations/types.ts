import {type SanityClient} from '@sanity/client'
import {type SanityDocument, type SanityDocumentLike, type Schema} from '@sanity/types'

import {type DocumentRevision, type HistoryStore} from '../../../history/createHistoryStore'
import {type DocumentPairTarget, type IdPair} from '../../types'
import {type DocumentVersionSnapshots} from '../snapshotPair'

/** @public */
export type MapDocument = (document: SanityDocumentLike) => SanityDocumentLike

/** @internal */
export interface OperationImpl<
  ExtraArgs extends any[] = [],
  DisabledReason extends string = string,
> {
  disabled: (args: OperationArgs) => DisabledReason | 'NOT_READY' | false
  execute(args: OperationArgs, ...extra: ExtraArgs): void
}

/**
 * How an {@link Operation.executeAsync} call ended:
 * - `success`: the request completed.
 * - `error`: the request failed, or the operation could not run.
 * - `cancelled`: a newer operation on the same document replaced this one. The request may still
 *   have reached the server.
 *
 * @internal
 */
export type OperationOutcome =
  | {type: 'success'}
  | {type: 'error'; error: Error}
  | {type: 'cancelled'}

/**
 * An operation on the local copy of the document, which is saved in the background. It has no
 * outcome to await, because its success says nothing about the server.
 *
 * @internal
 */
export interface LocalOperation<
  ExtraArgs extends any[] = [],
  ErrorStrings extends string = string,
> {
  disabled: false | ErrorStrings | 'NOT_READY'
  execute(...extra: ExtraArgs): void
}

/** @internal */
export interface Operation<
  ExtraArgs extends any[] = [],
  ErrorStrings extends string = string,
> extends LocalOperation<ExtraArgs, ErrorStrings> {
  /**
   * Does the same as `execute`, and resolves with the outcome of this call. A failure is an outcome
   * too, not a rejection. The operation keeps running if the component that called it unmounts.
   */
  executeAsync(...extra: ExtraArgs): Promise<OperationOutcome>
}

type GuardedOperation = Operation<any[], 'NOT_READY'>
type Patch = any

/** @internal */
// Note: Changing this interface in a backwards incompatible manner will be a breaking change
export interface OperationsAPI {
  commit: LocalOperation | GuardedOperation
  delete: Operation<[versions?: string[]], 'NOTHING_TO_DELETE' | 'NOT_READY' | 'TARGET_NOT_FOUND'>
  del: Operation<[versions?: string[]], 'NOTHING_TO_DELETE' | 'TARGET_NOT_FOUND'> | GuardedOperation
  publish:
    | Operation<
        [options?: PublishOptions],
        | 'LIVE_EDIT_ENABLED'
        | 'ALREADY_PUBLISHED'
        | 'NO_CHANGES'
        | 'NOT_PUBLISHABLE'
        | 'TARGET_NOT_FOUND'
      >
    | GuardedOperation
  patch:
    | LocalOperation<[patches: Patch[], initialDocument?: Record<string, any>]>
    | GuardedOperation
  discardChanges:
    | Operation<[], 'NO_CHANGES' | 'NOT_PUBLISHED' | 'TARGET_NOT_FOUND'>
    | GuardedOperation
  unpublish:
    | Operation<
        [],
        'LIVE_EDIT_ENABLED' | 'NOT_PUBLISHED' | 'ALREADY_UNPUBLISHED' | 'TARGET_NOT_FOUND'
      >
    | GuardedOperation
  duplicate:
    | Operation<
        [
          documentId: string,
          options?: {
            mapDocument?: MapDocument
          },
        ],
        'NOTHING_TO_DUPLICATE' | 'TARGET_NOT_FOUND'
      >
    | GuardedOperation
  restore: Operation<[revision: DocumentRevision]> | GuardedOperation
}

/**
 * Extra options for `publish.execute`.
 *
 * Maps to the action-specific optimistic lock field:
 * - variant publish → `ifPublishedVariantRevisionId`
 * - base publish → `ifPublishedRevisionId` (falls back to `snapshots.published._rev`
 *   when omitted)
 *
 * Variant publish locks cannot read the variant-of-published revision from pair
 * snapshots (that sibling is not in any slot). Callers that have
 * `publishedSibling` (e.g. PublishAction) pass its `_rev` here. Base draft
 * publish should omit this and keep using the published snapshot.
 *
 * @internal
 */
export interface PublishOptions {
  /** Revision of the published target to optimistic-lock against. */
  publishedRevisionId?: string
}

/** @internal */
export interface OperationArgs {
  historyStore: HistoryStore
  client: SanityClient
  schema: Schema
  typeName: string
  idPair: IdPair
  snapshots: {
    draft: null | SanityDocument
    published: null | SanityDocument
    version?: null | SanityDocument
  }
  draft: DocumentVersionSnapshots
  published: DocumentVersionSnapshots
  version?: DocumentVersionSnapshots
  /**
   * The pair target as declared by the caller (see {@link DocumentPairTarget}). Only present when
   * the caller passed a structured target; bare version-name strings and base-pair checkouts leave
   * it unset. The self-derived missing-version guard reads `allowCreate` from it.
   */
  target?: DocumentPairTarget
  /**
   * @deprecated it's always true. Preserved to avoid breaking changes
   * Will be removed in the next major version.
   */
  serverActionsEnabled: boolean
}
