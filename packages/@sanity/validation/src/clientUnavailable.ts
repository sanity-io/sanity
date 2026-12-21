export class ClientUnavailableError extends Error {
  override name = 'ClientUnavailableError'

  constructor() {
    super('A Sanity client is required to run this validation check')
  }
}

/**
 * Thrown when a validator reads `currentUser` where no user is available, as when validation runs
 * on a server, apart from whoever wrote the document. Role checks belong to access control.
 */
export class CurrentUserUnavailableError extends Error {
  override name = 'CurrentUserUnavailableError'

  constructor() {
    super('`currentUser` is not available to this validation check')
  }
}

/**
 * Sentinel passed as `currentUser` when no user is available (e.g. server validation). Kept inert
 * across internal context plumbing and replaced with a throwing getter on the object handed to
 * user callbacks so even truthiness checks like `if (context.currentUser)` throw.
 */
export const UNAVAILABLE_CURRENT_USER = Symbol('currentUserUnavailable')

export function withUnavailableCurrentUserGuard<T extends {currentUser?: unknown}>(context: T): T {
  if (context.currentUser !== UNAVAILABLE_CURRENT_USER) {
    return context
  }
  const guarded = {...context}
  Object.defineProperty(guarded, 'currentUser', {
    get() {
      throw new CurrentUserUnavailableError()
    },
    enumerable: true,
    configurable: true,
  })
  return guarded
}
