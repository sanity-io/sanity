import {filter, firstValueFrom, map, merge, type Observable, of, shareReplay} from 'rxjs'

import {isGoingToUnpublish} from '../../releases/util/isGoingToUnpublish'
import {type EditStateFor} from '../../store/document/document-pair/editState'
import {type DocumentStore} from '../../store/document/document-store'
import {CapabilityError} from '../errors'
import {type CapabilityDocumentSnapshot} from '../types'
import {getPairVersion, type ParsedTarget} from './documentTarget'
import {failWith, waitFor} from './waitFor'

const LOAD_TIMEOUT_MS = 20_000
const SYNC_TIMEOUT_MS = 10_000

/**
 * A type with live edit has no drafts, so the published document is the one to edit. A draft that
 * exists anyway stays what the editor shows.
 */
const getShownVersion = (version: string, state: EditStateFor): string =>
  version === 'drafts' && state.liveEditSchemaType && !state.draft ? 'published' : version

const getCurrent = (version: string, {draft, published, version: inBundle}: EditStateFor) => {
  if (version === 'published') return published
  if (version === 'drafts') return draft ?? published
  if (inBundle && isGoingToUnpublish(inBundle)) return published
  return inBundle ?? draft ?? published
}

/** @internal */
export const createSnapshot = (
  selectedVersion: string,
  state: EditStateFor,
): CapabilityDocumentSnapshot => {
  const version = getShownVersion(selectedVersion, state)
  const current = getCurrent(version, state)
  return {
    id: state.id,
    type: state.type,
    version,
    current,
    draft: state.draft,
    published: state.published,
    revision: current?._rev ?? null,
  }
}

/** @internal */
export interface DocumentPair {
  /** Saves what the user has typed, then reads. `_rev` does not move before that. */
  readSynced: (options: {
    signal: AbortSignal
    /** Rejects when the changes cannot be saved, instead of reading them as they are. */
    isRequired: boolean
  }) => Promise<EditStateFor>
  /** Whether the documents came to match within the time. */
  waitForState: (
    isMatch: (state: EditStateFor) => boolean,
    options: {signal: AbortSignal; timeoutMs: number},
  ) => Promise<boolean>
}

/**
 * Keeps the document checked out while `run` runs. It is the same pair the form uses, so it holds
 * the edits a person is making right now.
 *
 * @internal
 */
export const withDocumentPair = async <T>(
  {pair}: Pick<DocumentStore, 'pair'>,
  {publishedId, version}: Pick<ParsedTarget, 'publishedId' | 'version'>,
  documentType: string,
  run: (pair: DocumentPair) => Promise<T>,
): Promise<T> => {
  const args = [publishedId, documentType, getPairVersion(version)] as const
  const operations$ = pair.editOperations(...args)
  const isConsistent$ = pair.consistencyStatus(...args).pipe(filter(Boolean))
  const state$: Observable<EditStateFor> = pair.editState(...args).pipe(
    filter(({ready}) => ready),
    shareReplay({bufferSize: 1, refCount: true}),
  )
  // Pending edits are saved only while someone listens. Errors reach the reads below.
  const subscription = merge(state$, operations$).subscribe({error: () => undefined})

  const readSynced: DocumentPair['readSynced'] = async ({signal, isRequired}) => {
    await waitFor(state$, {
      signal,
      timeoutMs: LOAD_TIMEOUT_MS,
      onTimeout: failWith(
        () =>
          new CapabilityError('RUN_FAILED', 'The document could not be loaded. Try again later.'),
      ),
    })
    const operations = await waitFor(operations$.pipe(filter(({commit}) => !commit.disabled)), {
      signal,
      timeoutMs: SYNC_TIMEOUT_MS,
      onTimeout: () => of(null),
    })
    if (operations) {
      // The store applies operations a moment later, in order. Until this one is done, it can still
      // call itself consistent although the user has just typed something.
      const committed = waitFor<unknown>(
        pair.operationEvents(publishedId, documentType).pipe(filter(({op}) => op === 'commit')),
        {signal, timeoutMs: SYNC_TIMEOUT_MS, onTimeout: () => of(null)},
      )
      operations.commit.execute()
      await committed
    }
    await waitFor<unknown>(isConsistent$, {
      signal,
      timeoutMs: SYNC_TIMEOUT_MS,
      onTimeout: () => {
        if (!isRequired) return of(null)
        throw new CapabilityError(
          'TARGET_NOT_EDITABLE',
          'The document has changes that are not saved yet. Try again when the Studio is back in sync.',
        )
      },
    })
    return firstValueFrom(state$)
  }

  const waitForState: DocumentPair['waitForState'] = (isMatch, {signal, timeoutMs}) =>
    waitFor(state$.pipe(map(isMatch), filter(Boolean)), {
      signal,
      timeoutMs,
      onTimeout: () => of(false),
    })

  try {
    return await run({readSynced, waitForState})
  } finally {
    subscription.unsubscribe()
  }
}
