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
