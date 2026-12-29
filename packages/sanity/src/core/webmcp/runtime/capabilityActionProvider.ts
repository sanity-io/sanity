import {createNotImplementedError} from '../errors'
import {type StudioActionProvider, type WebMcpRuntime} from '../types'

/**
 * Offers the workspace's document capabilities as actions. Offers none yet.
 *
 * @internal
 */
export const createCapabilityActionProvider = (_runtime: WebMcpRuntime): StudioActionProvider => ({
  kind: 'capability',
  list: async () => [],
  run: async () => createNotImplementedError('Running a capability as an action').toOutcome(),
})
