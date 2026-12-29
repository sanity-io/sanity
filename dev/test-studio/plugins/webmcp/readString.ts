import {type ToolInput} from './types'

/** Chrome does not validate calls against `inputSchema`, so every tool checks its own input. */
export const readString = (input: ToolInput, key: string): string => {
  const value = input[key]
  if (typeof value !== 'string' || value === '') {
    throw new Error(`"${key}" must be a non-empty string`)
  }
  return value
}
