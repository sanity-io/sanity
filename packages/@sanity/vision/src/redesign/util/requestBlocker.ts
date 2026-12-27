/** What stops a tab from having a request to run, in the order the user has to fix it */
export type RequestBlocker = 'query' | 'params' | 'options'

/**
 * Why a tab has no request yet, or `undefined` when it has one: the query is empty, the params
 * are not valid, or an option (the API version, the one option that can be left unfinished)
 * is not usable
 */
export function getRequestBlocker({
  query,
  paramsValid,
  isValidApiVersion,
}: {
  query: string
  paramsValid: boolean
  isValidApiVersion: boolean
}): RequestBlocker | undefined {
  if (!query.trim()) return 'query'
  if (!paramsValid) return 'params'
  if (!isValidApiVersion) return 'options'
  return undefined
}
