import {type SanityDocument} from '@sanity/types'

import {type ServerValidator} from './createServerValidator'
import {type ValidationEvaluation} from './types'

/** @internal */
export type ValidationWorkerRequest =
  | {type: 'validate'; id: number; document: SanityDocument}
  | {type: 'cancel'; id: number}

/** @internal */
export type ValidationWorkerResponse =
  | {type: 'result'; id: number; evaluation: ValidationEvaluation}
  | {type: 'error'; id: number; message: string}

/**
 * The part of a worker's global scope the protocol uses, so it can be driven without a worker.
 *
 * @internal
 */
export interface ValidationWorkerScope {
  addEventListener(
    type: 'message',
    listener: (event: {data: ValidationWorkerRequest}) => void,
  ): void
  postMessage(message: ValidationWorkerResponse): void
}

/**
 * Answers `validate` requests with the validator. Checks that need a client stay pending: the
 * server runs them.
 *
 * @internal
 */
export function serveValidationWorker(
  scope: ValidationWorkerScope,
  validator: ServerValidator,
): void {
  const controllers = new Map<number, AbortController>()

  scope.addEventListener('message', ({data}) => {
    if (data.type === 'cancel') {
      controllers.get(data.id)?.abort()
      controllers.delete(data.id)
      return
    }

    const controller = new AbortController()
    controllers.set(data.id, controller)
    validator.validate(data.document, {signal: controller.signal}).then(
      (evaluation) => {
        if (controller.signal.aborted) return
        controllers.delete(data.id)
        scope.postMessage({type: 'result', id: data.id, evaluation})
      },
      (error: unknown) => {
        if (controller.signal.aborted) return
        controllers.delete(data.id)
        scope.postMessage({
          type: 'error',
          id: data.id,
          message: error instanceof Error ? error.message : String(error),
        })
      },
    )
  })
}
