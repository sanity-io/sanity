import {createNotImplementedError} from '../errors'
import {type BuiltinActionFactory} from '../types'

const notImplemented = createNotImplementedError('Publish')

/** @internal */
export const createPublishAction: BuiltinActionFactory = () => ({
  name: 'publish',
  title: 'Publish',
  effect: 'consequential',
  check: async () => ({
    available: false,
    code: notImplemented.code,
    message: notImplemented.message,
  }),
  run: async () => notImplemented.toOutcome(),
})
