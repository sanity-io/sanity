import {Portal} from '@sanity/ui'
import {act, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vitest'

import {createMockSanityClientAsClient} from '../../../../test/mocks/mockSanityClient'
import {type ProviderProps} from '../../config/studio/types'
import {createMockAuthStore} from '../../store/auth/mock/createMockAuthStore'
import {StudioLayout} from '../StudioLayout'
import {StudioProvider} from '../StudioProvider'

vi.mock('../components/navbar/new-document/NewDocumentButton')
vi.mock('../components/navbar/new-document/useNewDocumentOptions')
vi.mock('../components/navbar/presence/PresenceMenu')

function Layout() {
  return <div data-testid="layout">Fernway</div>
}

/** A plugin provider renders above `StudioLayout`, like the perspective resets do. */
function OverlayProvider(props: ProviderProps) {
  return (
    <>
      <Portal>
        <span data-testid="overlay">Release scheduled</span>
      </Portal>
      {props.renderDefault(props)}
    </>
  )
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
    studio: {components: {layout: Layout, provider: OverlayProvider}},
  }

  return render(
    <StudioProvider config={config}>
      <StudioLayout />
    </StudioProvider>,
  )
}

describe('StudioProvider', () => {
  it(
    'portals overlays from providers above StudioLayout inside the studio, not document.body',
    {timeout: 30_000},
    async () => {
      let container!: HTMLElement
      await act(async () => {
        container = renderStudio().container
      })

      await screen.findByTestId('layout', {}, {timeout: 15_000})
      expect(container.contains(screen.getByTestId('overlay'))).toBe(true)
    },
  )
})
