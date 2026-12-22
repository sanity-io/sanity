import {type SanityClient} from '@sanity/client'
import {Subject} from 'rxjs'

import {type OperationError} from './operationEvents'

// Commit cancellations are consumed by the mutation buffer. Publish expected write blocks
// separately so Studio can notify the user without erroring the document event stream.
const eventsByClient = new WeakMap<SanityClient, Subject<OperationError>>()

export function datasetWriteBlockEvents(client: SanityClient): Subject<OperationError> {
  let events = eventsByClient.get(client)
  if (!events) {
    events = new Subject()
    eventsByClient.set(client, events)
  }
  return events
}
