import {type ClientConfig, createClient, type SanityClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {type ServerValidator} from './createServerValidator'
import {type OnDemandValidationResponse} from './onDemandTypes'
import {validateAndStamp} from './validateAndStamp'
import {validateOnDemand} from './validateOnDemand'

/**
 * The part of a Sanity Function's context that is used.
 *
 * @internal
 */
export interface FunctionContext {
  clientOptions: ClientConfig
}

function log(message: string): void {
  // oxlint-disable-next-line no-console -- the log of a Function is what it prints
  console.log(message)
}

function createFunctionClient(clientOptions: ClientConfig): SanityClient {
  return createClient({
    ...clientOptions,
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'raw',
  })
}

/**
 * The handler of a document Function on `create` and `update` of the validated types. The Function's
 * filter should leave out revisions whose stamp has no pending checks, so that writing the final
 * stamp does not invoke it again.
 *
 * @internal
 */
export function createValidateOnWriteHandler(validator: ServerValidator) {
  return async ({
    context,
    event,
  }: {
    context: FunctionContext
    event: {data: SanityDocument}
  }): Promise<void> => {
    const result = await validateAndStamp({
      client: createFunctionClient(context.clientOptions),
      validator,
      document: event.data,
      log,
    })
    log(`${event.data._id}@${event.data._rev}: ${result.outcome}`)
  }
}

/**
 * The handler of a pubsub Function, which is the kind that can be invoked synchronously. It is not
 * tied to a dataset, so the one to read is set in `SANITY_VALIDATION_DATASET`. It also gets no token
 * by default, unlike a document Function.
 *
 * @internal
 */
export function createValidateOnDemandHandler(validator: ServerValidator, schemaVersion: string) {
  return async ({
    context,
    event,
  }: {
    context: FunctionContext
    event: {data: unknown}
  }): Promise<OnDemandValidationResponse> => {
    const dataset = process.env.SANITY_VALIDATION_DATASET || context.clientOptions.dataset
    if (!dataset) {
      throw new Error('Set SANITY_VALIDATION_DATASET in the `env` of the Function in the Blueprint')
    }
    // Without a token, drafts look missing and uniqueness checks pass because they see too little
    if (!context.clientOptions.token) {
      throw new Error(
        'Set `robotToken` on the Function in the Blueprint, so that it can read drafts',
      )
    }
    return validateOnDemand(event.data, {
      client: createFunctionClient({...context.clientOptions, dataset}),
      validator,
      schemaVersion,
    })
  }
}
