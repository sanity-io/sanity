import {type SanityClient} from '@sanity/client'
import {type Schema} from '@sanity/types'
import {
  asyncScheduler,
  defer,
  EMPTY,
  firstValueFrom,
  merge,
  type Observable,
  of,
  Subject,
  timer,
} from 'rxjs'
import {
  catchError,
  concatMap,
  filter,
  finalize,
  groupBy,
  ignoreElements,
  last,
  map,
  mergeMap,
  mergeMapTo,
  share,
  switchMap,
  take,
  tap,
  throttleTime,
} from 'rxjs/operators'

import {type HistoryStore} from '../../history/createHistoryStore'
import {type DocumentStoreExtraOptions} from '../getPairListener'
import {type IdPair} from '../types'
import {memoize} from '../utils/createMemoizer'
import {createMemoKey, getClientCredentialSegments} from '../utils/memoKey'
import {consistencyStatus} from './consistencyStatus'
import {getOperationStoreKey} from './getOperationStoreKey'
import {operationArgs} from './operationArgs'
import {commit} from './operations/commit'
import {del} from './operations/delete'
import {discardChanges} from './operations/discardChanges'
import {duplicate} from './operations/duplicate'
import {patch} from './operations/patch'
import {publish} from './operations/publish'
import {restore} from './operations/restore'
import {type OperationArgs, type OperationOutcome, type OperationsAPI} from './operations/types'
import {unpublish} from './operations/unpublish'
import {del as serverDel} from './serverOperations/delete'
import {discardChanges as serverDiscardChanges} from './serverOperations/discardChanges'
import {patch as serverPatch} from './serverOperations/patch'
import {publish as serverPublish} from './serverOperations/publish'
import {restore as serverRestore} from './serverOperations/restore'
import {unpublish as serverUnpublish} from './serverOperations/unpublish'

interface ExecuteArgs {
  operationName: keyof OperationsAPI
  idPair: IdPair
  typeName: string
  storeKey?: string
  extraArgs: any[]
}

function maybeObservable(v: void | Observable<any>) {
  return typeof v === 'undefined' ? of(null) : v
}

const operationImpls = {
  del: del,
  delete: del,
  publish,
  patch,
  commit,
  discardChanges,
  unpublish,
  duplicate,
  restore,
} as const

//as we add server operations one by one, we can add them here
// Note: Any changes must also be made to `createOperationsAPI`, which is defined in `packages/sanity/src/core/store/document/document-pair/operations/helpers.ts`.
const serverOperationImpls = {
  ...operationImpls,
  del: serverDel,
  delete: serverDel,
  discardChanges: serverDiscardChanges,
  patch: serverPatch,
  publish: serverPublish,
  unpublish: serverUnpublish,
  restore: serverRestore,
}

const execute = (
  operationName: keyof typeof operationImpls,
  operationArguments: OperationArgs,
  extraArgs: any[],
): Observable<any> => {
  const operation = serverOperationImpls[operationName]
  return defer(() =>
    merge(of(null), maybeObservable(operation.execute(operationArguments, ...extraArgs))),
  ).pipe(last())
}

const operationCalls$ = new Subject<ExecuteArgs>()

// How each call ended, including the ones a newer operation replaced, which emit no event
const callOutcomes$ = new Subject<{call: ExecuteArgs; outcome: OperationOutcome}>()

/** @internal */
export function emitOperation(
  operationName: keyof OperationsAPI,
  idPair: IdPair,
  typeName: string,
  extraArgs: any[],
  storeKey?: string,
): void {
  operationCalls$.next({operationName, idPair, typeName, storeKey, extraArgs})
}

// These are the operations that cannot be performed while the document is in an inconsistent state
const REQUIRES_CONSISTENCY = ['publish', 'unpublish', 'discardChanges', 'delete']

/**
 * @hidden
 * @beta */
export interface OperationError {
  type: 'error'
  /** @internal */
  op: keyof OperationsAPI
  id: string
  error: Error
  idPair: IdPair
}

/**
 * @hidden
 * @beta */
export interface OperationSuccess {
  type: 'success'
  /** @internal */
  op: keyof OperationsAPI
  id: string
  idPair: IdPair
}

interface IntermediarySuccess {
  type: 'success'
  args: ExecuteArgs
}

interface IntermediaryError {
  type: 'error'
  args: ExecuteArgs
  error: any
}

/** @internal */
export const operationEvents = memoize(
  (ctx: {
    client: SanityClient
    historyStore: HistoryStore
    schema: Schema
    /**
     * @deprecated Does nothing. Preserved to avoid breaking changes.
     * Will be removed in the next major version.
     */
    serverActionsEnabled?: Observable<boolean>
    extraOptions?: DocumentStoreExtraOptions
  }) => {
    const storeKey = getOperationStoreKey(ctx.client)

    const runOperation = (args: ExecuteArgs): Observable<IntermediarySuccess | IntermediaryError> =>
      operationArgs(ctx, args.idPair, args.typeName).pipe(
        take(1),
        switchMap((operationArguments) => {
          const requiresConsistency = REQUIRES_CONSISTENCY.includes(args.operationName)
          if (requiresConsistency) {
            operationArguments.published.commit()
            operationArguments.draft.commit()
            operationArguments.version?.commit()
          }
          const isConsistent$ = consistencyStatus(
            ctx.client,
            args.idPair,
            args.typeName,
            ctx.extraOptions,
          ).pipe(filter(Boolean))
          const ready$ = requiresConsistency ? isConsistent$.pipe(take(1)) : of(true)
          return ready$.pipe(
            switchMap(() => execute(args.operationName, operationArguments, args.extraArgs)),
          )
        }),
        map((): IntermediarySuccess => ({type: 'success', args})),
        catchError((err): Observable<IntermediaryError> => of({type: 'error', args, error: err})),
        // Announced before the listeners get the event: one of them can start another operation on
        // the document right away, which ends this one as cancelled
        tap((result) =>
          callOutcomes$.next({
            call: args,
            outcome:
              result.type === 'success' ? {type: 'success'} : {type: 'error', error: result.error},
          }),
        ),
        finalize(() => callOutcomes$.next({call: args, outcome: {type: 'cancelled'}})),
      )

    const result$: Observable<IntermediarySuccess | IntermediaryError> = operationCalls$.pipe(
      filter((op) => op.storeKey === storeKey || !op.storeKey),
      groupBy((op) => op.idPair.publishedId),
      mergeMap((group$) =>
        merge(
          // A commit only sends local changes to the server, so it runs on its own and never
          // cancels a pending operation. Otherwise the autocommit that follows a patch can cancel
          // a publish that is waiting for an earlier commit, and the publish is never sent. The
          // publish already commits pending changes itself before it waits.
          group$.pipe(
            filter((args) => args.operationName === 'commit'),
            mergeMap(runOperation),
          ),
          group$.pipe(
            filter((args) => args.operationName !== 'commit'),
            // although it might look like a bug, dropping pending async operations here is actually a feature
            // E.g. if the user types `publish` which is async and then starts patching (sync) then the publish
            // should be cancelled
            switchMap(runOperation),
          ),
        ),
      ),
      share(),
    )

    // this enables autocommit after patch operations
    const AUTOCOMMIT_INTERVAL = 1000
    const autoCommit$ = result$.pipe(
      filter((result) => result.type === 'success' && result.args.operationName === 'patch'),
      throttleTime(AUTOCOMMIT_INTERVAL, asyncScheduler, {leading: true, trailing: true}),
      concatMap((result) =>
        (window as any).SLOW ? timer(10000).pipe(map(() => result)) : of(result),
      ),
      tap((result) => {
        emitOperation('commit', result.args.idPair, result.args.typeName, [], result.args.storeKey)
      }),
    )

    // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
    return merge(result$, autoCommit$.pipe(mergeMapTo(EMPTY)))
  },
  (ctx) =>
    // Per credential (token+dataset+projectId): this captures `ctx.client` and
    // drives commits/mutations through it, so a cross-tab re-login (new token)
    // must get a fresh entry rather than replaying the stale-token client. See
    // getClientCredentialSegments.
    createMemoKey(getClientCredentialSegments(ctx.client)),
)

/**
 * Emits an operation like {@link emitOperation}, and resolves with the outcome of this call. A
 * failure is an outcome too, not a rejection.
 *
 * @internal
 */
export function emitOperationAsync(
  ctx: Pick<OperationArgs, 'client' | 'historyStore' | 'schema'>,
  operationName: keyof OperationsAPI,
  idPair: IdPair,
  typeName: string,
  extraArgs: any[],
): Promise<OperationOutcome> {
  const call: ExecuteArgs = {
    operationName,
    idPair,
    typeName,
    storeKey: getOperationStoreKey(ctx.client),
    extraArgs,
  }

  // Listen before emitting: the operation can complete synchronously, and it only runs while
  // something listens to `operationEvents`, which the calling component may stop doing.
  const outcome = firstValueFrom(
    merge(
      operationEvents(ctx).pipe(ignoreElements()),
      callOutcomes$.pipe(
        filter((ended) => ended.call === call),
        map((ended) => ended.outcome),
      ),
    ),
  )
  operationCalls$.next(call)

  return outcome
}
