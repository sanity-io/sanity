import {of} from 'rxjs'

import {createNotImplementedError} from '../errors'
import {type DocumentService, type WebMcpRuntime} from '../types'

/**
 * Reads and writes documents through the Studio's own store, whether or not they are open. Not
 * implemented yet.
 *
 * @internal
 */
export const createDocumentService = (
  _options: Pick<WebMcpRuntime, 'getStudioState' | 'documentStore' | 'grantsStore'>,
): DocumentService => ({
  observe: () => of(null),
  resolve: () => Promise.reject(createNotImplementedError('Reading a document')),
  create: () => Promise.reject(createNotImplementedError('Creating a document')),
})
