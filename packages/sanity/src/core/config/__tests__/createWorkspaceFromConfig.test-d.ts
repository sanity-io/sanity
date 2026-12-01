import {type SanityClient} from '@sanity/client'
import {describe, expectTypeOf, test} from 'vitest'

import {type CreateWorkspaceFromConfigOptions} from '../resolveConfig'

declare const client: SanityClient

/**
 * The variant that takes a `currentUser`. `CreateWorkspaceFromConfigOptions` is a union with a
 * plain `SingleWorkspace`, and an object literal assigned to a union is not excess-property
 * checked against the other member, so pick the member we care about.
 */
type WorkspaceWithUser = Extract<CreateWorkspaceFromConfigOptions, {currentUser: unknown}>

describe('CreateWorkspaceFromConfigOptions', () => {
  test('accepts a current user without the deprecated role', () => {
    const options: WorkspaceWithUser = {
      projectId: 'project-id',
      dataset: 'production',
      currentUser: {
        id: 'user',
        name: 'User',
        email: 'user@example.com',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
      getClient: () => client,
    }

    expectTypeOf(options).toBeObject()
  })

  test('still accepts a current user that includes role', () => {
    const options: WorkspaceWithUser = {
      projectId: 'project-id',
      dataset: 'production',
      currentUser: {
        id: 'user',
        name: 'User',
        email: 'user@example.com',
        role: 'administrator',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
      getClient: () => client,
    }

    expectTypeOf(options).toBeObject()
  })
})
