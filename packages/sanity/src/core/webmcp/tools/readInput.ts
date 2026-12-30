import {CapabilityError} from '../errors'

type ToolInput = Record<string, unknown>

/** An empty string counts as left out: agents send it for parameters they do not need. */
export const readText = (input: ToolInput, name: string): string | undefined => {
  const value = input[name]
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

export const readRequiredText = (input: ToolInput, name: string): string => {
  const value = readText(input, name)
  if (value === undefined) throw new CapabilityError('INVALID_INPUT', `"${name}" is required`)
  return value
}

export const readInteger = (
  input: ToolInput,
  name: string,
  {min, max, fallback}: {min: number; max: number; fallback: number},
): number => {
  const value = input[name]
  if (value === undefined || value === null) return fallback
  if (typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max) {
    return value
  }
  throw new CapabilityError(
    'INVALID_INPUT',
    `"${name}" must be a whole number from ${min} to ${max}`,
  )
}

export const readOffset = (input: ToolInput, max: number = Number.MAX_SAFE_INTEGER): number =>
  readInteger(input, 'offset', {min: 0, max, fallback: 0})
