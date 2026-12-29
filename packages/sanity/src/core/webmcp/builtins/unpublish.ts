import {createNotImplementedError} from '../errors'
import {type BuiltinActionFactory} from '../types'

const notImplemented = createNotImplementedError('Unpublish')

/** @internal */
export const createUnpublishAction: BuiltinActionFactory = () => ({
  name: 'unpublish',
  title: 'Unpublish',
  effect: 'consequential',
  check: async () => ({
    available: false,
    code: notImplemented.code,
    message: notImplemented.message,
  }),
  run: async () => notImplemented.toOutcome(),
})
