import {render, screen} from '@testing-library/react'
import {userEvent} from '@testing-library/user-event'
import {afterEach, describe, expect, it} from 'vitest'

import {Dialog, Popover, Portal, PortalProvider, Tooltip} from '..'
import {Menu, MenuButton, MenuItem} from '../../menu'
import {KitRoot} from '../../primitives/KitRoot'
import {resolvePortalElement} from '../Portal'

const hosts: HTMLElement[] = []

function host(name: string): HTMLElement {
  const element = document.createElement('div')
  element.dataset.host = name
  document.body.append(element)
  hosts.push(element)
  return element
}

afterEach(() => {
  for (const element of hosts.splice(0)) element.remove()
})

describe('resolvePortalElement', () => {
  it('takes the named element, else the default element', () => {
    const named = host('named')
    const fallback = host('default')
    const provided = host('provided')
    const portal = {element: provided, elements: {default: fallback, named}}

    expect(resolvePortalElement(portal, 'named')).toBe(named)
    expect(resolvePortalElement(portal, 'missing')).toBe(fallback)
  })

  it('takes the provider element without a name, else the default element', () => {
    const fallback = host('default')
    const provided = host('provided')

    expect(resolvePortalElement({element: provided, elements: {default: fallback}})).toBe(provided)
    expect(resolvePortalElement({element: null, elements: {default: fallback}})).toBe(fallback)
    expect(resolvePortalElement({element: null, elements: {named: null}}, 'named')).toBeNull()
  })

  it('is null when nothing is there', () => {
    expect(resolvePortalElement({element: null})).toBeNull()
    expect(resolvePortalElement({element: null}, 'named')).toBeNull()
  })
})

describe('portal targets', () => {
  it('Portal renders into the default element for an unknown name, and the body without a provider', () => {
    const fallback = host('default')

    render(
      <PortalProvider __unstable_elements={{default: fallback}}>
        <Portal __unstable_name="unknown">
          <p>Named portal</p>
        </Portal>
        <Portal>
          <p>Unnamed portal</p>
        </Portal>
      </PortalProvider>,
    )
    expect(fallback).toContainElement(screen.getByText('Named portal'))
    expect(fallback).toContainElement(screen.getByText('Unnamed portal'))

    render(
      <Portal __unstable_name="unknown">
        <p>No provider</p>
      </Portal>,
    )
    expect(document.body).toContainElement(screen.getByText('No provider'))
    expect(fallback).not.toContainElement(screen.getByText('No provider'))
  })

  it('a Portal in the body carries the root theme of the studio, and one in a provided element does not need to', () => {
    const provided = host('provided')

    render(
      <KitRoot scheme="dark">
        <PortalProvider element={provided}>
          <Portal>
            <p>In the provider</p>
          </Portal>
        </PortalProvider>
        <PortalProvider>
          <Portal>
            <p>In the body</p>
          </Portal>
        </PortalProvider>
      </KitRoot>,
    )
    expect(provided).toContainElement(screen.getByText('In the provider'))
    expect(provided.querySelector('[data-ui="KitRoot"]')).toBeNull()

    const root = screen.getByText('In the body').closest('[data-ui="KitRoot"]')
    expect(root).not.toBeNull()
    expect(root?.parentElement).toBe(document.body)
    expect(root).toHaveAttribute('data-scheme', 'dark')
    expect(root?.hasAttribute('style')).toBe(false)
  })

  it('a popup with portal falls back to the default element, and stays in place without a provider', () => {
    const fallback = host('default')

    render(
      <>
        <PortalProvider __unstable_elements={{default: fallback}}>
          <Popover content={<p>True popup</p>} open portal>
            <button type="button">One</button>
          </Popover>
          <Popover content={<p>Unknown popup</p>} open portal="unknown">
            <button type="button">Two</button>
          </Popover>
          <Tooltip content="Tip text" portal="unknown">
            <button type="button">Three</button>
          </Tooltip>
        </PortalProvider>
        <Popover content={<p>Bare popup</p>} open portal="unknown">
          <button type="button">Four</button>
        </Popover>
      </>,
    )

    expect(fallback).toContainElement(screen.getByText('True popup'))
    expect(fallback).toContainElement(screen.getByText('Unknown popup'))
    expect(fallback).toContainElement(screen.getByText('Tip text'))
    expect(fallback).not.toContainElement(screen.getByText('Bare popup'))
  })

  it('a menu popup resolves popover.portal the same way', async () => {
    const fallback = host('default')

    render(
      <PortalProvider __unstable_elements={{default: fallback}}>
        <MenuButton
          button={<button type="button">Actions</button>}
          id="actions"
          menu={
            <Menu>
              <MenuItem text="Duplicate" />
            </Menu>
          }
          popover={{portal: 'unknown'}}
        />
      </PortalProvider>,
    )
    await userEvent.click(screen.getByRole('button', {name: 'Actions'}))
    expect(fallback).toContainElement(screen.getByRole('menu', {hidden: true}))
  })

  it('a Dialog resolves its portal like a Portal does', () => {
    const named = host('named')
    const fallback = host('default')

    render(
      <PortalProvider __unstable_elements={{default: fallback, named}}>
        <Dialog header="Named" id="named-dialog" portal="named">
          Named body
        </Dialog>
        <Dialog header="Unknown" id="unknown-dialog" portal="unknown">
          Unknown body
        </Dialog>
      </PortalProvider>,
    )

    expect(named).toContainElement(screen.getByRole('dialog', {hidden: true, name: 'Named'}))
    expect(fallback).toContainElement(screen.getByRole('dialog', {hidden: true, name: 'Unknown'}))
  })
})
