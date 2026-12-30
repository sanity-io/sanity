import {CapabilityError} from '../errors'
import {type CapabilityDocument, type CapabilityTargetDocument} from '../types'

/** @internal */
export interface WriteTracker {
  /** Whether a write was saved, may have been saved, or is still in progress. */
  hasPossibleWrite: () => boolean
  track: <TDocument extends CapabilityDocument | CapabilityTargetDocument>(
    document: TDocument,
  ) => TDocument
}

/**
 * Remembers whether a call may have written something, on any of its documents.
 *
 * @internal
 */
export const createWriteTracker = (): WriteTracker => {
  let possibleWrites = 0

  const trackWrite = async <TResult>(write: () => Promise<TResult>): Promise<TResult> => {
    possibleWrites++
    try {
      return await write()
    } catch (error) {
      // Only a blocked write certainly left the document alone
      if (error instanceof CapabilityError && error.status === 'blocked') possibleWrites--
      throw error
    }
  }

  return {
    hasPossibleWrite: () => possibleWrites > 0,
    track: (document) => ({
      ...document,
      edit: (patches, options) => trackWrite(() => document.edit(patches, options)),
      ...('publish' in document && {publish: () => trackWrite(() => document.publish())}),
    }),
  }
}
