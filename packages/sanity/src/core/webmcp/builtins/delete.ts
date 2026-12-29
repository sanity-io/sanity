import {createNotImplementedError} from '../errors'
import {type BuiltinActionFactory} from '../types'

const notImplemented = createNotImplementedError('Delete')

/** @internal */
export const createDeleteAction: BuiltinActionFactory = () => ({
  name: 'delete',
  title: 'Delete',
  effect: 'consequential',
  check: async () => ({
    available: false,
    code: notImplemented.code,
    message: notImplemented.message,
  }),
  run: async () => notImplemented.toOutcome(),
})
