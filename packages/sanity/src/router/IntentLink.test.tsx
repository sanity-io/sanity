import {render, screen} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import noop from 'lodash-es/noop.js'
import {describe, expect, it, vi} from 'vitest'

import {IntentLink} from './IntentLink'
import {route} from './route'
import {RouterProvider} from './RouterProvider'

vi.mock('./stickyParams', () => ({
  STICKY_PARAMS: ['aTestStickyParam'],
}))

describe('IntentLink', () => {
  it('resolves an intent link when params are omitted', () => {
    const router = route.create('/test', [route.intents('/intent')])
    render(<IntentLink intent="edit">Edit</IntentLink>, {
      wrapper: ({children}) => (
        <RouterProvider onNavigate={noop} router={router} state={{}}>
          {children}
        </RouterProvider>
      ),
    })

    expect(screen.getByRole('link', {name: 'Edit'}).getAttribute('href')).toBe('/test/intent/edit')
  })

  it('should resolve intent link with query params', () => {
    const router = route.create('/test', [route.intents('/intent')])
    const component = render(
      <IntentLink
        intent="edit"
        params={{
          id: 'document-id-123',
          type: 'document-type',
        }}
        searchParams={[['aTestStickyParam', `aStickyParam.value`]]}
      />,
      {
        wrapper: ({children}) => (
          <RouterProvider onNavigate={noop} router={router} state={{}}>
            {children}
          </RouterProvider>
        ),
      },
    )
    // Component should render the query param in the href
    expect(component.container.querySelector('a')?.href).toContain(
      '/test/intent/edit/id=document-id-123;type=document-type/?aTestStickyParam=aStickyParam.value',
    )
  })

  it('should preserve sticky parameters when resolving intent link', () => {
    const router = route.create('/test', [route.intents('/intent')])
    const component = render(
      <IntentLink
        intent="edit"
        params={{
          id: 'document-id-123',
          type: 'document-type',
        }}
      />,
      {
        wrapper: ({children}) => (
          <RouterProvider
            onNavigate={noop}
            router={router}
            state={{
              _searchParams: [['aTestStickyParam', 'aStickyParam.value']],
            }}
          >
            {children}
          </RouterProvider>
        ),
      },
    )
    // Component should render the query param in the href
    expect(component.container.querySelector('a')?.href).toContain(
      '/test/intent/edit/id=document-id-123;type=document-type/?aTestStickyParam=aStickyParam.value',
    )
  })

  it('should allow sticky parameters to be overridden when resolving intent link', () => {
    const router = route.create('/test', [route.intents('/intent')])
    const component = render(
      <IntentLink
        intent="edit"
        params={{
          id: 'document-id-123',
          type: 'document-type',
        }}
        searchParams={[['aTestStickyParam', `aStickyParam.value.to-be-defined`]]}
      />,
      {
        wrapper: ({children}) => (
          <RouterProvider
            onNavigate={noop}
            router={router}
            state={{
              _searchParams: [['aTestStickyParam', 'aStickyParam.value.to-be-overridden']],
            }}
          >
            {children}
          </RouterProvider>
        ),
      },
    )
    // Component should render the query param in the href
    expect(component.container.querySelector('a')?.href).toContain(
      '/test/intent/edit/id=document-id-123;type=document-type/?aTestStickyParam=aStickyParam.value.to-be-defined',
    )
    expect(component.container.querySelector('a')?.href).not.toContain(
      'aTestStickyParam=aStickyParam.value.to-be-overridden',
    )
  })

  it('should remove a sticky parameter when overridden with an empty string', () => {
    const router = route.create('/test', [route.intents('/intent')])
    const component = render(
      <IntentLink
        intent="edit"
        params={{
          id: 'document-id-123',
          type: 'document-type',
        }}
        searchParams={[['aTestStickyParam', '']]}
      />,
      {
        wrapper: ({children}) => (
          <RouterProvider
            onNavigate={noop}
            router={router}
            state={{
              _searchParams: [['aTestStickyParam', 'aStickyParam.value']],
            }}
          >
            {children}
          </RouterProvider>
        ),
      },
    )
    expect(component.container.querySelector('a')?.getAttribute('href')).toBe(
      '/test/intent/edit/id=document-id-123;type=document-type/',
    )
  })

  it('should honor `replace` when navigating instead of forwarding it to the DOM', async () => {
    const router = route.create('/test', [route.intents('/intent')])
    const onNavigate = vi.fn()
    render(
      <IntentLink intent="edit" params={{id: 'document-id-123', type: 'document-type'}} replace>
        Edit
      </IntentLink>,
      {
        wrapper: ({children}) => (
          <RouterProvider onNavigate={onNavigate} router={router} state={{}}>
            {children}
          </RouterProvider>
        ),
      },
    )

    const anchor = screen.getByRole('link', {name: 'Edit'})
    expect(anchor).not.toHaveAttribute('replace')

    await userEvent.click(anchor)

    expect(onNavigate).toHaveBeenCalledWith({
      path: '/test/intent/edit/id=document-id-123;type=document-type/',
      replace: true,
    })
  })
})
