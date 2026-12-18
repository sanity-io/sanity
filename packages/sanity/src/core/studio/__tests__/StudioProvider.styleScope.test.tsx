import {useToast} from '@sanity/ui/toast'
import {act, render, screen} from '@testing-library/react'
import {useEffect} from 'react'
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
function ToastingProvider(props: ProviderProps) {
  const toast = useToast()

  useEffect(() => {
    toast.push({title: <span data-testid="toast">Release scheduled</span>})
  }, [toast])

  return props.renderDefault(props)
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
    studio: {components: {layout: Layout, provider: ToastingProvider}},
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

  it(
    'renders toasts from providers above StudioLayout inside the scope',
    {timeout: 30_000},
    async () => {
      // oxlint-disable-next-line testing-library/no-unnecessary-act -- the studio suspends during mount
      await act(async () => {
        renderStudio()
      })

      const toast = await screen.findByTestId('toast', {}, {timeout: 15_000})
      expect(studioScope()?.contains(toast)).toBe(true)
    },
  )
})
