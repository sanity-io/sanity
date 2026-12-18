import {act, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {createMockAuthStore} from '../../store/auth/mock/createMockAuthStore'
import {StudioLayout} from '../StudioLayout'
import {StudioProvider} from '../StudioProvider'

vi.mock('../components/navbar/new-document/NewDocumentButton')
vi.mock('../components/navbar/new-document/useNewDocumentOptions')
vi.mock('../components/navbar/presence/PresenceMenu')

function Layout() {
  return <div data-testid="layout">Fernway</div>
}

function renderStudio() {
  const client = createMockSanityClientAsClient()
  const config = {
    projectId: 'ppsg7ml5',
    dataset: 'production',
    schema: {types: []},
    auth: createMockAuthStore({
      client,
      currentUser: {
        id: 'pT4kR9mQ2',
        name: 'Ada',
        email: 'ada@fernway.example',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
    }),
    studio: {components: {layout: Layout}},
  }

  return render(
    <StudioProvider config={config}>
      <StudioLayout />
    </StudioProvider>,
  )
}

/** `StudioStyleScope` renders its portal element as the last child of its scope element. */
function studioScope() {
  return document.querySelector('[data-portal]')?.parentElement
}

describe('StudioProvider', () => {
  it('renders StudioLayout inside the studio style scope', {timeout: 30_000}, async () => {
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the studio suspends during mount
    await act(async () => {
      renderStudio()
    })

    const layout = await screen.findByTestId('layout', {}, {timeout: 15_000})
    expect(studioScope()?.contains(layout)).toBe(true)
  })
})
