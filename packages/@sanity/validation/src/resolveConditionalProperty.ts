import {type ConditionalProperty, type CurrentUser, type Path} from '@sanity/types'

import {withUnavailableCurrentUserGuard} from './clientUnavailable'

interface ConditionalPropertyCallbackContext {
  parent?: unknown
  document?: Record<string, unknown>
  currentUser: Omit<CurrentUser, 'role'> | null
  value: unknown
  path: Path
}

export function resolveConditionalProperty(
  property: ConditionalProperty,
  context: ConditionalPropertyCallbackContext,
) {
  const {currentUser, document, parent, value, path} = context

  if (typeof property === 'boolean' || property === undefined) return Boolean(property)

  const callbackContext = withUnavailableCurrentUserGuard({
    document: document as never,
    parent,
    value,
    currentUser,
    path,
  })

  // oxlint-disable-next-line no-unnecessary-boolean-literal-compare -- runtime callbacks may return non-booleans
  return property(callbackContext) === true
}
