import {type CapabilityOutcome} from './types'

/** @beta */
export interface CapabilityErrorOptions {
  /**
   * `unknown` when something may have been written, for example when a request to another service
   * timed out.
   *
   * @defaultValue `blocked`
   */
  status?: 'blocked' | 'unknown'
}

/**
 * Throw it from `run` to end a capability with a stable code. The `message` tells the caller, often
 * an agent, what to do.
 *
 * @example
 * ```ts
 * throw new CapabilityError('EMBARGOED', 'The embargo ends on 4 May. Publish it after that.')
 * ```
 *
 * @beta
 */
export class CapabilityError extends Error {
  readonly code: string
  readonly status: 'blocked' | 'unknown'

  constructor(code: string, message: string, {status = 'blocked'}: CapabilityErrorOptions = {}) {
    super(message)
    this.name = 'CapabilityError'
    this.code = code
    this.status = status
  }

  /** @internal */
  toOutcome(): Extract<CapabilityOutcome, {status: 'blocked' | 'unknown'}> {
    return {status: this.status, code: this.code, message: this.message}
  }
}

/** @internal */
export const createNotImplementedError = (feature: string): CapabilityError =>
  new CapabilityError('NOT_IMPLEMENTED', `${feature} is not available yet`)
