import {type SanityDocument} from '@sanity/types'
import {
  getDocumentValidationStamp,
  getValidationStampId,
  isValidationStampDocument,
  type ValidationEvaluation,
  type ValidationStampDocument,
  type ValidationWorkerRequest,
  type ValidationWorkerResponse,
} from '@sanity/validation/_internal'
import {combineLatest, Observable, of} from 'rxjs'
import {distinctUntilChanged, map, scan, startWith, switchMap} from 'rxjs/operators'

import {type ServerValidationConfig} from '../config/types'
import {type ValidationStatus} from '../validation'
import {reconcileValidationStatus} from './reconcileValidationStatus'

function withoutMetadata(document: SanityDocument | null | undefined) {
  if (!document) return null
  const {_rev, _updatedAt, _stamp, ...content} = document
  return content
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
        document$.pipe(
          scan(
            (previous, document) => {
              const rev = document?._rev
              // A stamp changes the `_rev` but no content, so edits that were not committed before it
              // arrived still are not.
              const isStampWrite = Boolean(rev) && getDocumentValidationStamp(document)?.rev === rev
              if (!previous.rev || (rev !== previous.rev && !isStampWrite)) {
                return {
                  document,
                  rev,
                  content: JSON.stringify(withoutMetadata(document)),
                  dirty: false,
                }
              }
              if (previous.dirty) {
                return {document, rev, content: previous.content, dirty: true}
              }
              const content = JSON.stringify(withoutMetadata(document))
              return {document, rev, content, dirty: content !== previous.content}
            },
            {
              document: undefined as SanityDocument | null | undefined,
              rev: undefined as string | undefined,
              content: '',
              dirty: false,
            },
          ),
          distinctUntilChanged(
            (prev, next) =>
              prev.rev === next.rev &&
              prev.dirty === next.dirty &&
              Boolean(prev.document?._type) === Boolean(next.document?._type),
          ),
        ),
        documentToValidate$.pipe(
          switchMap((document) =>
            document?._type ? runtime.validateLocally(document) : of(undefined),
          ),
          startWith(undefined),
        ),
        runtime.observeStamp(documentId),
      ]).pipe(
        map(([{document, dirty: hasUncommittedEdits}, local, stamp]) =>
          reconcileValidationStatus({document, local, stamp, hasUncommittedEdits}),
        ),
      ),
  }

  return runtime
}
