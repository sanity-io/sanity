import {getErrorMessage} from '../../util/getErrorMessage'
import {isRecord} from '../../util/isRecord'
import {CapabilityError} from '../errors'
import {type AgentTool, type CapabilityOutcome} from '../types'
import {validateToolInput} from './validateToolInput'

/**
 * What an agent receives when a call fails. `code` is stable, `message` says what to do about it.
 *
 * @internal
 */
export interface AgentToolFailure {
  isError: true
  code: string
  message: string
}

const readSignal = (options: unknown): AbortSignal | undefined =>
  isRecord(options) && options.signal instanceof AbortSignal ? options.signal : undefined

const toJsonValue = (value: unknown): unknown => {
  try {
    const json = JSON.stringify(value)
    return json === undefined ? null : JSON.parse(json)
  } catch {
    throw new CapabilityError(
      'INVALID_RESULT',
      'The tool ran, but its result cannot be written as JSON. Check its effect before you retry.',
    )
  }
}

const toFailure = (error: unknown): AgentToolFailure | CapabilityOutcome => {
  if (error instanceof CapabilityError) {
    // Not a failure: an agent that retries it could do the same thing twice
    if (error.status === 'unknown') return error.toOutcome()
    return {isError: true, code: error.code, message: error.message}
  }
  if (error instanceof Error && error.name === 'AbortError') {
    return {
      isError: true,
      code: 'ABORTED',
      message: 'The call was cancelled. Changes it already made are kept.',
    }
  }
  return {isError: true, code: 'TOOL_FAILED', message: getErrorMessage(error)}
}

/**
 * The callback a browser runs for a tool. It never rejects: Chrome replaces the message of a
 * rejection with "Tool execution failed", so an agent in the page would not learn what went wrong.
 *
 * @internal
 */
export const createExecuteCallback =
  (tool: AgentTool) =>
  async (input: unknown, options?: unknown): Promise<unknown> => {
    try {
      const values = validateToolInput(tool.inputSchema, input)
      return toJsonValue(await tool.execute(values, {signal: readSignal(options)}))
    } catch (error) {
      const failure = toFailure(error)
      if ('isError' in failure && failure.code === 'TOOL_FAILED') {
        console.error(`The WebMCP tool "${tool.name}" failed`, error)
      }
      return failure
    }
  }
