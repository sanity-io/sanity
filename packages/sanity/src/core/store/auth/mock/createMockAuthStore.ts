import {type SanityClient} from '@sanity/client'
import {type CurrentUser} from '@sanity/types'
import {of} from 'rxjs'

import {type AuthStore} from '../types'

/** @internal */
export interface MockAuthStoreOptions {
  /**
   * `role` is deprecated on `CurrentUser` and only repeats the first entry of `roles`, so callers
   * may leave it out. It is derived below to keep the emitted `AuthState` a full `CurrentUser`.
   */
  currentUser: (Omit<CurrentUser, 'role'> & {role?: string}) | null
  client: SanityClient
}

/**
 * Creates a mock `AuthStore` (for testing) that emits an `AuthState` derived
 * from the `client` and `currentUser` given.
 *
 * @internal
 */
export function createMockAuthStore({client, currentUser = null}: MockAuthStoreOptions): AuthStore {
  const user: CurrentUser | null = currentUser
    ? {
        ...currentUser,
        // oxlint-disable-next-line no-deprecated -- the emitted user is a full `CurrentUser`
        role: currentUser.role ?? currentUser.roles[0]?.name ?? '',
      }
    : null
  return {
    state: of({authenticated: true, client, currentUser: user}),
  }
}
