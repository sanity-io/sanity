import {createNotImplementedError} from '../errors'
import {type BuiltinActionFactory} from '../types'

const notImplemented = createNotImplementedError('Discard changes')

/** @internal */
export const createDiscardChangesAction: BuiltinActionFactory = () => ({
  name: 'discardChanges',
  title: 'Discard changes',
  effect: 'consequential',
  check: async () => ({
    available: false,
    code: notImplemented.code,
    message: notImplemented.message,
  }),
  run: async () => notImplemented.toOutcome(),
})
