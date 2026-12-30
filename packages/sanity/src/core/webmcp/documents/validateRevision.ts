import {type ValidationMarker} from '@sanity/types'
import {filter, map} from 'rxjs'

import {CapabilityError} from '../errors'
import {type CapabilityDocumentSnapshot, type WebMcpRuntime} from '../types'
import {failWith, waitFor} from './waitFor'

const VALIDATION_TIMEOUT_MS = 20_000

/**
 * The validation result for exactly the revision in the snapshot. The Studio keeps showing the
 * previous result while a new one is being made.
 *
 * @internal
 */
export const validateRevision = (
  {documentStore}: Pick<WebMcpRuntime, 'documentStore'>,
  {current, type}: CapabilityDocumentSnapshot,
  signal: AbortSignal,
): Promise<ValidationMarker[]> => {
  if (!current) return Promise.resolve([])
  const status$ = documentStore.pair.validation(current._id, type, false, {
    scheduling: 'immediate',
    listener: 'document',
  })
  return waitFor(
    status$.pipe(
      filter(({isValidating, revision}) => !isValidating && revision === current._rev),
      map(({validation}) => validation),
    ),
    {
      signal,
      timeoutMs: VALIDATION_TIMEOUT_MS,
      onTimeout: failWith(
        () =>
          new CapabilityError(
            'STALE_REVISION',
            'The document changed while it was being validated. Read it again.',
          ),
      ),
    },
  )
}
