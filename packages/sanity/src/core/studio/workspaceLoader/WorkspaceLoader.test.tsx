import {getClient} from '@sanity/sdk'
import {useSanityInstance} from '@sanity/sdk-react'
import {act, render, screen} from '@testing-library/react'
import {createMemoryHistory} from 'history'
import {describe, expect, it} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {createMockAuthStore} from '../../store/auth/mock/createMockAuthStore'
import {StudioProvider} from '../StudioProvider'

function SdkProbe() {
  const instance = useSanityInstance()
  const client = getClient(instance, {apiVersion: '2024-11-12'})

  return (
    <div data-testid="sdk-probe">
      <span data-testid="instance-prefix">{instance.config.requestTagPrefix}</span>
      <span data-testid="client-prefix">{client.config().requestTagPrefix}</span>
    </div>
  )
}

describe('WorkspaceLoader', () => {
  it(
    'configures the embedded SDK instance with requestTagPrefix "studio"',
    {timeout: 30_000},
    async () => {
      const client = createMockSanityClientAsClient()
      const auth = createMockAuthStore({
        client,
        currentUser: {
          id: 'doug',
          name: 'Doug',
          email: 'doug@sanity.io',
          // oxlint-disable-next-line no-deprecated -- `role` is still part of CurrentUser
          role: 'admin',
          roles: [{name: 'administrator', title: 'Administrator'}],
        },
      })
      const history = createMemoryHistory({initialEntries: ['/']})

      // oxlint-disable-next-line testing-library/no-unnecessary-act -- the workspace resolves asynchronously during mount
      await act(async () => {
        render(
          <StudioProvider
            config={{
              name: 'default',
              title: 'Default',
              projectId: 'test',
              dataset: 'production',
              schema: {types: []},
              auth,
            }}
            unstable_history={history}
          >
            <SdkProbe />
          </StudioProvider>,
        )
      })

      // The workspace tree is loaded lazily, and transforming it on a cold cache takes longer than
      // the default timeout of `findBy*`
      expect(await screen.findByTestId('instance-prefix', {}, {timeout: 15_000})).toHaveTextContent(
        'studio',
      )
      expect(screen.getByTestId('client-prefix')).toHaveTextContent('sanity.sdk.studio')
    },
  )
})
