import {createNotImplementedError} from '../errors'
import {type BuiltinActionFactory, type StudioActionProvider, type WebMcpRuntime} from '../types'
import {createDeleteAction} from './delete'
import {createDiscardChangesAction} from './discardChanges'
import {createPublishAction} from './publish'
import {createUnpublishAction} from './unpublish'

/** @internal */
export const builtinActionFactories: readonly BuiltinActionFactory[] = [
  createPublishAction,
  createUnpublishAction,
  createDiscardChangesAction,
  createDeleteAction,
]

/**
 * Offers the built-in actions the Studio's configuration left in place, see `originalActions.ts`.
 * Offers none yet.
 *
 * @internal
 */
export const createBuiltinActionProvider = (_runtime: WebMcpRuntime): StudioActionProvider => ({
  kind: 'builtin',
  list: async () => [],
  run: async () => createNotImplementedError('Running a built-in action').toOutcome(),
})
