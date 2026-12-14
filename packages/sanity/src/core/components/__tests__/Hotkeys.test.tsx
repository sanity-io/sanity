import {render} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {Hotkeys} from '../Hotkeys'

describe('Hotkeys', () => {
  test('renders a kbd root holding one kbd per key', () => {
    const {container} = render(<Hotkeys keys={['Ctrl', 'K']} makePlatformAware={false} />)

    const root = container.firstElementChild
    expect(root?.tagName).toBe('KBD')
    expect(root?.getAttribute('data-ui')).toBe('Hotkeys')
    expect(Array.from(root?.querySelectorAll('kbd') ?? []).map((key) => key.textContent)).toEqual([
      'Ctrl',
      'K',
    ])
  })

  test('forwards its ref to the kbd root', () => {
    let element: HTMLElement | null = null
    const {container} = render(
      <Hotkeys
        keys={['Esc']}
        makePlatformAware={false}
        ref={(node) => {
          element = node
        }}
      />,
    )

    expect(element).toBe(container.firstElementChild)
    expect(element).toBeInstanceOf(HTMLElement)
    expect((element as HTMLElement | null)?.tagName).toBe('KBD')
  })

  test('renders nothing for no keys', () => {
    let element: HTMLElement | null = null
    const {container, rerender} = render(
      <Hotkeys
        keys={[]}
        ref={(node) => {
          element = node
        }}
      />,
    )
    expect(container).toBeEmptyDOMElement()
    expect(element).toBeNull()

    rerender(<Hotkeys />)
    expect(container).toBeEmptyDOMElement()
  })

  test('passes the props of the element through to the kbd root', () => {
    const {container} = render(
      <Hotkeys data-testid="keys" keys={['Alt', 'P']} makePlatformAware={false} />,
    )
    expect(container.querySelector('[data-testid="keys"]')?.tagName).toBe('KBD')
  })
})
