import {type SanityDocument} from '@sanity/types'
import {
  getValidationStampId,
  isValidationStampDocument,
  type ValidationEvaluation,
  type ValidationStampDocument,
  type ValidationWorkerRequest,
  type ValidationWorkerResponse,
} from '@sanity/validation/_internal'
import {dequal} from 'dequal/lite'
import pickBy from 'lodash-es/pickBy.js'
import {combineLatest, Observable, of} from 'rxjs'
import {catchError, map, startWith, switchMap} from 'rxjs/operators'

import {type ServerValidationConfig} from '../config/types'
import {type ValidationStatus} from '../validation'
import {reconcileValidationStatus} from './reconcileValidationStatus'

/** The `_rev` and the content, without attributes that are not edited, such as `_stamp`. */
function getRevisionContent(document: SanityDocument) {
  return pickBy(document, (_value, key) => key === '_rev' || !key.startsWith('_'))
}

/**
 * Whether the edited document is what the server has stored. The `_rev` alone cannot tell: it stays
 * the same until an edit is committed, and a stamp for older content can arrive before that.
 */
function isStored(
  document: SanityDocument | null | undefined,
  storedDocument: SanityDocument | undefined,
) {
  if (!document || !storedDocument) return !document && !storedDocument
  return dequal(getRevisionContent(document), getRevisionContent(storedDocument))
}

/** The part of `Worker` the runtime uses. */
export interface ServerValidationWorker {
  postMessage(message: ValidationWorkerRequest): void
  addEventListener(
    type: 'message',
    listener: (event: {data: ValidationWorkerResponse}) => void,
  ): void
}

/** @internal */
export interface ServerValidationRuntime {
  handles(typeName: string): boolean
  /** Validates the document in the worker. Checks that need a client are left to the server. */
  validateLocally(document: SanityDocument): Observable<ValidationEvaluation>
  observeStamp(documentId: string): Observable<ValidationStampDocument | null>
  /**
   * The validation status of a document: the worker's result until the server's stamp is for the
   * document's `_rev`. `documentToValidate$` emits only when the content changes.
   */
  observeStatus(
    documentId: string,
    document$: Observable<SanityDocument | null | undefined>,
    documentToValidate$: Observable<SanityDocument | null | undefined>,
  ): Observable<ValidationStatus>
}

/** @internal */
export function createServerValidationRuntime({
  config,
  observeDocument,
}: {
  config: Pick<ServerValidationConfig, 'types'> & {
    createWorker: () => ServerValidationWorker
  }
  observeDocument: (id: string) => Observable<SanityDocument | undefined>
}): ServerValidationRuntime {
  const types = new Set(config.types)
  const pending = new Map<number, (response: ValidationWorkerResponse) => void>()
  let worker: ServerValidationWorker | undefined
  let nextId = 0

  function getWorker() {
    if (worker) return worker
    worker = config.createWorker()
    worker.addEventListener('message', ({data}) => {
      pending.get(data.id)?.(data)
      pending.delete(data.id)
    })
    return worker
  }

  const runtime: ServerValidationRuntime = {
    handles: (typeName) => types.has(typeName),

    validateLocally: (document) =>
      new Observable<ValidationEvaluation>((subscriber) => {
        const id = ++nextId
        const target = getWorker()
        pending.set(id, (response) => {
          if (response.type === 'error') {
            subscriber.error(new Error(response.message))
            return
          }
          subscriber.next(response.evaluation)
          subscriber.complete()
        })
        target.postMessage({type: 'validate', id, document})
        return () => {
          if (pending.delete(id)) target.postMessage({type: 'cancel', id})
        }
      }),

    observeStamp: (documentId) =>
      observeDocument(getValidationStampId(documentId)).pipe(
        map((document) => (isValidationStampDocument(document) ? document : null)),
      ),

    observeStatus: (documentId, document$, documentToValidate$) =>
      combineLatest([
        document$,
        observeDocument(documentId).pipe(startWith(undefined)),
        documentToValidate$.pipe(
          switchMap((document) =>
            document?._type
              ? runtime.validateLocally(document).pipe(
                  // The worker's result is only a preview, so a failed run leaves it to the server
                  catchError((error) => {
                    console.error('Failed to validate the document in the worker', error)
                    return of(undefined)
                  }),
                )
              : of(undefined),
          ),
          startWith(undefined),
        ),
        runtime.observeStamp(documentId),
      ]).pipe(
        map(([document, storedDocument, local, stamp]) =>
          reconcileValidationStatus({
            document,
            local,
            stamp,
            hasUncommittedEdits: !isStored(document, storedDocument),
          }),
        ),
      ),
  }

  return runtime
}
