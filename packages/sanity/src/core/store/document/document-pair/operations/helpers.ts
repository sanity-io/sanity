import {type IdPair} from '../../types'
import {getOperationStoreKey} from '../getOperationStoreKey'
import {emitOperation, emitOperationAsync} from '../operationEvents'
import {del as serverDel} from '../serverOperations/delete'
import {discardChanges as serverDiscardChanges} from '../serverOperations/discardChanges'
import {patch as serverPatch} from '../serverOperations/patch'
import {publish as serverPublish} from '../serverOperations/publish'
import {restore as serverRestore} from '../serverOperations/restore'
import {unpublish as serverUnpublish} from '../serverOperations/unpublish'
import {commit} from './commit'
import {duplicate} from './duplicate'
import {
  type LocalOperation,
  type Operation,
  type OperationArgs,
  type OperationImpl,
  type OperationsAPI,
} from './types'

function createOperationGuard(opName: string): Operation<any[], 'NOT_READY'> {
  const createError = () => new Error(`Called ${opName} before it was ready.`)
  return {
    disabled: 'NOT_READY',
    execute: () => {
      throw createError()
    },
    executeAsync: async () => ({type: 'error', error: createError()}),
  }
}

// This creates a version of the operations api that will throw if called.
// Most operations depend on having the "current document state" available locally and if an action gets called
// before we have the state available, we throw an error to signal "premature" invocation before ready
export const GUARDED: OperationsAPI = {
  commit: createOperationGuard('commit'),
  delete: createOperationGuard('delete'),
  del: createOperationGuard('del'),
  publish: createOperationGuard('publish'),
  patch: createOperationGuard('patch'),
  discardChanges: createOperationGuard('discardChanges'),
  unpublish: createOperationGuard('unpublish'),
  duplicate: createOperationGuard('duplicate'),
  restore: createOperationGuard('restore'),
}

function createTargetNotFoundOperation(opName: string): Operation<any[], 'TARGET_NOT_FOUND'> {
  const createError = () =>
    new Error(
      `Cannot execute "${opName}": the selected target (release or variant) does not contain this document.`,
    )
  return {
    disabled: 'TARGET_NOT_FOUND',
    execute: () => {
      throw createError()
    },
    executeAsync: async () => ({type: 'error', error: createError()}),
  }
}

// The operations api emitted when the declared target (release or variant) has no document.
// Every operation is disabled and throws if executed anyway: falling back to the base
// draft/published pair in this state is exactly the failure mode the guard exists to prevent.
export const TARGET_NOT_FOUND_OPERATIONS: OperationsAPI = {
  commit: createTargetNotFoundOperation('commit'),
  delete: createTargetNotFoundOperation('delete'),
  del: createTargetNotFoundOperation('del'),
  publish: createTargetNotFoundOperation('publish'),
  patch: createTargetNotFoundOperation('patch'),
  discardChanges: createTargetNotFoundOperation('discardChanges'),
  unpublish: createTargetNotFoundOperation('unpublish'),
  duplicate: createTargetNotFoundOperation('duplicate'),
  restore: createTargetNotFoundOperation('restore'),
}
const OPERATION_NAMES = Object.keys(GUARDED) as (keyof OperationsAPI)[]

/**
 * `execute` only emits the operation name with the id pair, type name and store key the api
 * was created for; the arguments are read from the live `operationArgs` stream at execution
 * time. `disabled` is therefore the only field a consumer can observe changing.
 */
export function hasSameDisabledState(a: OperationsAPI, b: OperationsAPI): boolean {
  return OPERATION_NAMES.every((name) => a[name].disabled === b[name].disabled)
}

const createEmitter =
  (operationName: keyof OperationsAPI, idPair: IdPair, typeName: string, storeKey: string) =>
  (...executeArgs: any[]) =>
    emitOperation(operationName, idPair, typeName, executeArgs, storeKey)

const createAsyncEmitter =
  (
    operationName: keyof OperationsAPI,
    {client, historyStore, schema, idPair, typeName}: OperationArgs,
  ) =>
  (...executeArgs: any[]) =>
    emitOperationAsync({client, historyStore, schema}, operationName, idPair, typeName, executeArgs)

function wrapLocal<ExtraArgs extends any[], DisabledReason extends string>(
  opName: keyof OperationsAPI,
  op: OperationImpl<ExtraArgs, DisabledReason>,
  operationArgs: OperationArgs,
): LocalOperation<ExtraArgs, DisabledReason> {
  const disabled = op.disabled(operationArgs)
  const storeKey = getOperationStoreKey(operationArgs.client)
  return {
    disabled,
    execute: createEmitter(opName, operationArgs.idPair, operationArgs.typeName, storeKey),
  }
}

function wrap<ExtraArgs extends any[], DisabledReason extends string>(
  opName: keyof OperationsAPI,
  op: OperationImpl<ExtraArgs, DisabledReason>,
  operationArgs: OperationArgs,
): Operation<ExtraArgs, DisabledReason> {
  return {
    ...wrapLocal(opName, op, operationArgs),
    executeAsync: createAsyncEmitter(opName, operationArgs),
  }
}

export function createOperationsAPI(args: OperationArgs): OperationsAPI {
  const operations: OperationsAPI = {
    commit: wrapLocal('commit', commit, args),
    duplicate: wrap('duplicate', duplicate, args),
    delete: wrap('delete', serverDel, args),
    del: wrap('delete', serverDel, args),
    discardChanges: wrap('discardChanges', serverDiscardChanges, args),
    patch: wrapLocal('patch', serverPatch, args),
    publish: wrap('publish', serverPublish, args),
    unpublish: wrap('unpublish', serverUnpublish, args),
    restore: wrap('restore', serverRestore, args),
  }

  // Self-derived target guard: a version was requested for an existing document, but the version
  // document doesn't exist. Mutating in this state would silently manifest the version out of
  // thin air (`patch` creates the version document) or operate on the base pair (`publish` would
  // publish the draft), so the mutating operations are disabled regardless of what the caller
  // declared. Deliberately excluded:
  // - New documents (no draft, published, or version snapshots): typing must still create the
  //   release version locally via its deterministic id (create-on-first-edit). This does not
  //   apply to a declared variant target: a variant document is never created from its id, so a
  //   missing variant document is guarded regardless of the base pair.
  // - `restore` (history restore into a release) legitimately creates missing versions.
  // - `delete` / `duplicate` operate on the whole document group.
  const isVariantTarget = args.target?.kind === 'variant'
  const targetMissing = Boolean(
    args.idPair.versionId &&
    !args.snapshots.version &&
    (isVariantTarget || args.snapshots.draft || args.snapshots.published),
  )

  if (!targetMissing) {
    return operations
  }

  // A declared creatable variant target: the variant document doesn't exist yet, but its id is
  // known ahead of time (the server-advertised `_system.draft` weak ref on the variant-of-published
  // sibling), so typing must create it seeded from the published variant — exactly like the base
  // pair creates the draft from published. Only `patch` and `commit` are exempted: the document
  // still doesn't exist, so publish/unpublish/discardChanges stay `TARGET_NOT_FOUND` until it does.
  const allowVersionCreate = args.target?.kind === 'variant' && args.target.allowCreate === true

  return {
    ...operations,
    commit: allowVersionCreate ? operations.commit : createTargetNotFoundOperation('commit'),
    patch: allowVersionCreate ? operations.patch : createTargetNotFoundOperation('patch'),
    publish: createTargetNotFoundOperation('publish'),
    unpublish: createTargetNotFoundOperation('unpublish'),
    discardChanges: createTargetNotFoundOperation('discardChanges'),
    // Restore can create a missing release version, but not a variant document: the restore path
    // only sees the version id, whose opaque variant scope is indistinguishable from a release id,
    // and the declared target is not available at execution time (`execute` re-reads the operation
    // arguments from the live document stream).
    restore: isVariantTarget ? createTargetNotFoundOperation('restore') : operations.restore,
  }
}
