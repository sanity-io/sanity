export interface ParsedApiQueryString {
  query: string
  params: Record<string, unknown>
  options: Record<string, string>
}

/** A `$param` of the query string whose value is not JSON */
export class InvalidParamJsonError extends Error {
  /** The parameter's name, without the `$` */
  readonly param: string

  constructor(param: string, options: {cause: unknown}) {
    super(`The value of the parameter "$${param}" is not valid JSON`, options)
    this.name = 'InvalidParamJsonError'
    this.param = param
  }
}

export function parseApiQueryString(qs: URLSearchParams): ParsedApiQueryString {
  const params: Record<string, unknown> = {}
  const options: Record<string, string> = {}

  for (const [key, value] of qs.entries()) {
    if (key[0] === '$') {
      // Defined rather than assigned: `$__proto__` is a valid GROQ parameter, and assigning that
      // key would set the object's prototype instead of adding the parameter
      const name = key.slice(1)
      let parsedValue: unknown
      try {
        parsedValue = JSON.parse(value)
      } catch (error) {
        throw new InvalidParamJsonError(name, {cause: error})
      }
      Object.defineProperty(params, name, {
        value: parsedValue,
        enumerable: true,
        configurable: true,
        writable: true,
      })
      continue
    }

    // The options the tool has a setting for. The rest of what `@sanity/client` writes into a
    // query URL (`tag`, `returnQuery`, `lastLiveEventId`, `cacheMode`, …) is passed over, so a URL
    // carrying it still loads
    if (key === 'perspective' || key === 'variant' || key === 'resultSourceMap') {
      options[key] = value
      continue
    }
  }

  return {query: qs.get('query') || '', params, options}
}
