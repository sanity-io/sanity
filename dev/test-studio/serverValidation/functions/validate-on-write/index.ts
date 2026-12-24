import {type ClientConfig, createClient} from '@sanity/client'
import {type SanityDocument} from '@sanity/types'

import {validateAndStamp} from '../../stampDocument'

export interface DocumentEventContext {
  clientOptions: ClientConfig
}

/**
 * Document Function on `create` and `update` of the validated types. Its filter leaves out revisions
 * whose stamp has no pending checks, so writing the final stamp never triggers it again.
 */
export async function handler({
  context,
  event,
}: {
  context: DocumentEventContext
  event: {data: SanityDocument}
}) {
  const client = createClient({
    ...context.clientOptions,
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'raw',
  })
  const result = await validateAndStamp({client, document: event.data, log: console.log})
  console.log(`${event.data._id}@${event.data._rev}: ${result.outcome}`)
}
