import {getErrorMessage} from '../../util/getErrorMessage'
import {type Capability, type CapabilityAvailability, type CapabilityCheckContext} from '../types'

const AVAILABLE: CapabilityAvailability = {available: true}

/**
 * Runs `check` while rendering, before there is any input. A `check` that throws makes the
 * capability unavailable instead of taking down the UI around it.
 *
 * @internal
 */
export const checkAvailability = (
  {name, check}: Capability,
  context: Omit<CapabilityCheckContext<Capability['input'], Capability['target']>, 'input'>,
): CapabilityAvailability => {
  if (!check) return AVAILABLE
  try {
    return check({...context, input: {}})
  } catch (error) {
    console.error(`The "check" function of the capability "${name}" failed`, error)
    return {available: false, code: 'RUN_FAILED', message: getErrorMessage(error)}
  }
}
