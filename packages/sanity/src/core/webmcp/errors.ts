import {type CapabilityOutcome} from './types'

/**
 * Thrown by the runtime when a guard stops a call. Becomes a `blocked` outcome.
 *
 * @internal
 */
export class CapabilityError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'CapabilityError'
    this.code = code
  }

  toOutcome(): Extract<CapabilityOutcome, {status: 'blocked'}> {
    return {status: 'blocked', code: this.code, message: this.message}
  }
}

/** @internal */
export const createNotImplementedError = (feature: string): CapabilityError =>
  new CapabilityError('NOT_IMPLEMENTED', `${feature} is not available yet`)
