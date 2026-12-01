import {firstValueFrom} from 'rxjs'
import {describe, expect, test} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../../../test/mocks/mockSanityClient'
import {createMockAuthStore} from '../createMockAuthStore'

const client = createMockSanityClientAsClient()

describe('createMockAuthStore', () => {
  test('derives the deprecated role from roles when the caller leaves it out', async () => {
    const store = createMockAuthStore({
      client,
      currentUser: {
        id: 'user',
        name: 'User',
        email: 'user@example.com',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
    })

    const state = await firstValueFrom(store.state)
    // oxlint-disable-next-line no-deprecated -- that is the field the mock fills in
    expect(state.currentUser?.role).toBe('administrator')
  })

  test('keeps a role the caller passed', async () => {
    const store = createMockAuthStore({
      client,
      currentUser: {
        id: 'user',
        name: 'User',
        email: 'user@example.com',
        role: 'editor',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
    })

    const state = await firstValueFrom(store.state)
    // oxlint-disable-next-line no-deprecated -- assert the caller's role wins
    expect(state.currentUser?.role).toBe('editor')
  })

  test('emits a null user when none is given', async () => {
    const store = createMockAuthStore({client, currentUser: null})

    const state = await firstValueFrom(store.state)
    expect(state.currentUser).toBeNull()
  })
})
