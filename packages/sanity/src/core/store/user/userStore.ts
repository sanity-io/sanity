import {type SanityClient} from '@sanity/client'
import {type CurrentUser, type User} from '@sanity/types'
import DataLoader from 'dataloader'

import {isRecord} from '../../util/isRecord'

/** @internal */
export interface UserStoreOptions {
  client: SanityClient
  currentUser: CurrentUser | null
}

const INTERNAL_USER_IDS: User[] = [
  {
    id: '<system>',
    displayName: 'Sanity',
    imageUrl: 'https://public.sanity.io/logos/favicon-192.png',
  },
]

/**
 * How long loads are collected before they are sent: about one frame, so the avatars and previews
 * that mount together share a request. A timer rather than `requestAnimationFrame`, because the
 * store also runs outside the browser (the CLI, SSR) and frames stop in a hidden tab.
 */
const BATCH_WINDOW_MS = 16

/**
 * @hidden
 * @beta */
export interface UserStore {
  getUser(userId: string): Promise<User | null>
  getUsers(userIds: string[]): Promise<User[]>
}

/**
 * The signed-in user as the `User` record the user store answers `me`, and the user's own id,
 * with. Components that already hold the current user can render it directly instead of asking
 * the store and waiting for the same record.
 *
 * @internal
 */
export function getUserFromCurrentUser(currentUser: CurrentUser): User {
  return {
    id: currentUser.id,
    displayName: currentUser.name,
    imageUrl: currentUser.profileImage,
    sanityUserId: currentUser.sanityUserId ?? undefined,
  }
}

/**
 * Given a `client` and a `currentUser` creates a datastore that handles
 * fetching, batch fetching, and caching users.
 *
 * @internal
 */
export function createUserStore({client: _client, currentUser}: UserStoreOptions): UserStore {
  const client = _client.withConfig({apiVersion: '2021-06-07'})

  const userLoader = new DataLoader<string, User | null>(
    async (userIds) => {
      const value = await client.request<(User | null)[]>({
        url: `/users/${userIds.join(',')}`,
        tag: 'users.get',
      })
      const response = Array.isArray(value) ? value : [value]
      const users = response.reduce(
        (acc, next) => {
          if (next?.id) {
            acc[next.id] = next
          }
          return acc
        },
        {} as Record<string, User | null>,
      )
      return userIds.map((id) => users[id] || null)
    },
    {
      batchScheduleFn: (dispatch) => setTimeout(dispatch, BATCH_WINDOW_MS),
      /**
       * User IDs are generally 9 bytes long, but external user IDs may be longer.
       * In order to keep the HTTP header size below ~8KB, we limit the batch size.
       * ~4kB for user IDs in paths should allow for plenty of headers, if need be.
       */
      maxBatchSize: 400,
    },
  )

  const userFromCurrentUser = currentUser && getUserFromCurrentUser(currentUser)

  userLoader.prime('me', userFromCurrentUser)

  if (userFromCurrentUser?.id) {
    userLoader.prime(userFromCurrentUser.id, userFromCurrentUser)
  }

  INTERNAL_USER_IDS.forEach((user) => userLoader.prime(user.id, user))

  return {
    getUser: async (userId) => {
      if (!userId) return Promise.resolve(null)

      try {
        return await userLoader.load(userId)
      } catch (err) {
        /**
         * 403 Forbidden responses indicate that the current user doesn't have read access to project members.
         * In these instances, we don't throw and resolve `null` instead.
         * Components consuming this (such as `<UserAvatar>`) shouldn't render anything in these cases.
         */
        if (err.statusCode === 403) {
          return Promise.resolve(null)
        }
        // Throw all other errors
        throw err
      }
    },
    getUsers: async (userIds) => {
      const results = await userLoader.loadMany(userIds)
      /**
       * Unlike `load()`, DataLoader's `loadMany()` will always resolve even if it contains `Error` instances.
       * Here, we remove all Errors (or more specifically, only include records with valid IDs).
       */
      return results.filter(
        (result): result is User => isRecord(result) && typeof result.id === 'string',
      )
    },
  }
}
