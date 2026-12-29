import {createNotImplementedError} from '../errors'
import {
  type CapabilityInputField,
  type CapabilityOutcome,
  type CapabilityTarget,
  type RunCapabilityOptions,
  type WebMcpRuntime,
} from '../types'

/**
 * Resolves the target, then runs guards, input validation, `check`, confirmation and `check` again
 * before `run`. Blocks every call for now.
 *
 * @internal
 */
export const runCapability = async <
  TFields extends readonly CapabilityInputField[],
  TTarget extends CapabilityTarget,
  TResult,
>(
  _runtime: WebMcpRuntime,
  {capability}: RunCapabilityOptions<TFields, TTarget, TResult>,
): Promise<CapabilityOutcome<TResult>> =>
  createNotImplementedError(`Running "${capability.name}"`).toOutcome()
