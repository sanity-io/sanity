/**
 * SSR Hydration is hard to get right.
 * It's not a concern when using `sanity dev`, `sanity build` or `sanity deploy` as we ship a client-only application
 * that does not perform any attempt of hydration.
 * However, when using `<Studio />` embedded into a library like Remix or Next.js, then:
 * 1. The server will render as much as it can (including the Studio), in a single render pass.
 *    It's a single pass, code like useEffect, or state setters etc won't trigger a state update or a re-render.
 * 2. The client will then take over, and use the `hydrateRoot` API (https://beta.reactjs.org/apis/react-dom/client/hydrateRoot) which will skip the first render pass and not attempt to produce any HTML or mutate the DOM.
 *    Instead, it will attempt to reuse the existing DOM and only attach event listeners.
 * 3. It's critical that the server and client renders are identical, otherwise the client can in worst case scenarios attach event handlers to the wrong elements.
 * 4. In development mode React will attempt to detect if there's a mismatch and warn, in production however it opts for speed and skips this check to enable fast hydration.
 *
 * The purpose of this testing suite is to guarantee that `<Studio />` is fully compatible the APIs that are used for hydration:
 * a) https://beta.reactjs.org/apis/react-dom/client/hydrateRoot
 * b) https://beta.reactjs.org/apis/react-dom/server/renderToString
 *
 * Parts of the Studio can only render in the browser, so a server render of `<Studio />` needs a Suspense boundary
 * around it: the server renders its fallback, and the client renders the Studio when it hydrates.
 */
import {type SanityClient} from '@sanity/client'
import {render, waitFor} from '@testing-library/react'
import {act, Suspense} from 'react'
import {hydrateRoot} from 'react-dom/client'
import {renderToStaticMarkup, renderToString} from 'react-dom/server'
import {describe, expect, it, vi} from 'vitest'

import {createMockSanityClient} from '../../../test/mocks/mockSanityClient'
import {createMockAuthStore} from '../store/auth/mock/createMockAuthStore'
import {Studio} from './Studio'

const client = createMockSanityClient() as any as SanityClient
const config = {
  projectId: 'test',
  dataset: 'test',
  auth: createMockAuthStore({client, currentUser: null}),
}

vi.mock('./components/navbar/new-document/NewDocumentButton')
vi.mock('./components/navbar/new-document/useNewDocumentOptions')
vi.mock('./components/navbar/presence/PresenceMenu')

describe('Studio', () => {
  it('SSR without a Suspense boundary around it throws', () => {
    expect(() => renderToString(<Studio config={config} />)).toThrow(
      /client rendering was requested outside a Suspense boundary/,
    )
  })

  it(`SSR to static markup doesn't throw or warn`, () => {
    const spy = vi.spyOn(console, 'error')

    expect(
      renderToStaticMarkup(
        <Suspense fallback={null}>
          <Studio config={config} />
        </Suspense>,
      ),
    ).toBe('')

    expect(console.error).not.toHaveBeenCalled()

    spy.mockReset()
    spy.mockRestore()
  })
  it(`SSR to markup for hydration doesn't throw`, async () => {
    const spy = vi.spyOn(console, 'error')
    const node = document.createElement('div')
    document.body.appendChild(node)

    const app = (
      <Suspense fallback={null}>
        <Studio config={config} />
      </Suspense>
    )

    const html = renderToString(app)
    expect(html).toMatch(/^<!--\$!-->.*<!--\/\$-->$/s)
    node.innerHTML = html

    const root = await act(() => hydrateRoot(node, app))
    expect(node.querySelector('template')).toBeNull()
    expect(node.childElementCount).toBeGreaterThan(0)
    act(() => root.unmount())

    expect(console.error).not.toHaveBeenCalled()

    spy.mockReset()
    spy.mockRestore()
  })

  it('loads the workspace for a signed-in user', {timeout: 30_000}, async () => {
    const types = vi.fn(() => [])
    const auth = createMockAuthStore({
      client,
      currentUser: {
        id: 'doug',
        name: 'Doug',
        email: 'doug@sanity.io',
        // oxlint-disable-next-line no-deprecated -- will fix in follow up PR
        role: 'admin',
        roles: [{name: 'administrator', title: 'Administrator'}],
      },
    })

    // oxlint-disable-next-line testing-library/no-unnecessary-act -- StudioProvider suspends via lazy/Suspense on mount
    await act(async () => {
      render(<Studio config={{...config, auth, schema: {types}}} />)
    })

    await waitFor(() => expect(types).toHaveBeenCalledOnce(), {timeout: 15_000})
  })
})
