// @vitest-environment node
import {createClient, SanityClient} from '@sanity/client'
import {type User} from '@sanity/types'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {createUserStore} from '../userStore'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('userStore outside the browser', () => {
  it('batches lookups made together without requestAnimationFrame', async () => {
    expect(globalThis.requestAnimationFrame).toBeUndefined()

    const request = vi
      .spyOn(SanityClient.prototype, 'request')
      .mockImplementation(async ({url = ''}) =>
        url
          .slice(url.lastIndexOf('/') + 1)
          .split(',')
          .map((id): User => ({id, displayName: `User ${id}`})),
      )
    const client = createClient({
      projectId: 'p',
      dataset: 'd',
      apiVersion: '2021-06-07',
      useCdn: false,
    })
    const userStore = createUserStore({client, currentUser: null})

    const [first, second] = await Promise.all([
      userStore.getUser('pAbC'),
      userStore.getUser('pDeF'),
    ])

    expect(first).toEqual({id: 'pAbC', displayName: 'User pAbC'})
    expect(second).toEqual({id: 'pDeF', displayName: 'User pDeF'})
    expect(request).toHaveBeenCalledTimes(1)
    expect(request).toHaveBeenCalledWith({url: '/users/pAbC,pDeF', tag: 'users.get'})
  })
})
