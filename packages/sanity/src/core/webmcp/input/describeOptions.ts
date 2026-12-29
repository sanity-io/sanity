import {type CapabilityInputField} from '../types'

const readOption = (option: unknown): {value: unknown; title?: unknown} => {
  if (typeof option !== 'object' || option === null) return {value: option}
  return {
    value: 'value' in option ? option.value : undefined,
    title: 'title' in option ? option.title : undefined,
  }
}

/**
 * Describes the options of a list. With `isEnumListed` the values are in the schema already, so
 * only options with a title of their own are worth describing.
 *
 * @internal
 */
export const describeOptions = (
  {options}: CapabilityInputField,
  {isEnumListed}: {isEnumListed: boolean},
): string => {
  const list = options && 'list' in options ? options.list : undefined
  if (!Array.isArray(list)) return ''

  const described = list
    .map(readOption)
    .filter(({value}) => value !== undefined)
    .map(({value, title}) => ({
      text: JSON.stringify(value),
      title: typeof title === 'string' && title !== String(value) ? title : undefined,
    }))
    .filter(({title}) => !isEnumListed || title !== undefined)
    .map(({text, title}) => (title ? `${text} (${title})` : text))

  return described.length > 0 ? `Options: ${described.join(', ')}` : ''
}
