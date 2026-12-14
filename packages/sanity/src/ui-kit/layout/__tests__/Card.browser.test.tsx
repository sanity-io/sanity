import {type ComponentProps} from 'react'
import {describe, expect, it} from 'vitest'
import {render} from 'vitest-browser-react'
import {userEvent} from 'vitest/browser'

import {readOnlyPane} from '../../../structure/diffView/components/DiffViewPane.css'
import {KitProvider} from '../../theme'
import {Card} from '../Card/Card'

function LinkComponent(props: ComponentProps<'a'>) {
  return <a {...props} />
}

const PAINTED = [
  'background-color',
  'color',
  'border-top-color',
  'box-shadow',
  'cursor',
  'text-decoration-line',
  'outline-style',
  '--card-bg-color',
  '--card-fg-color',
  '--card-muted-fg-color',
] as const

function painted(element: Element): Record<string, string> {
  const style = getComputedStyle(element)
  return Object.fromEntries(PAINTED.map((name) => [name, style.getPropertyValue(name).trim()]))
}

describe('Card rendered through a link component', () => {
  it.each(['light', 'dark'] as const)(
    'paints a selected Card like a native anchor Card in the %s scheme',
    async (scheme) => {
      await render(
        <KitProvider scheme={scheme}>
          <Card padding={3}>
            <Card
              as={LinkComponent}
              data-as="a"
              data-testid="component"
              href="#"
              padding={3}
              selected
              tone="primary"
              __unstable_focusRing
            >
              Selected
            </Card>
            <Card
              as="a"
              data-testid="native"
              href="#"
              padding={3}
              selected
              tone="primary"
              __unstable_focusRing
            >
              Selected
            </Card>
          </Card>
        </KitProvider>,
      )
      const component = document.querySelector<HTMLElement>('[data-testid="component"]')!
      const native = document.querySelector<HTMLElement>('[data-testid="native"]')!

      expect(painted(component)).toEqual(painted(native))
      // The selected colours are not the resting ones
      const resting = document.createElement('div')
      expect(painted(component)['background-color']).not.toBe(painted(resting)['background-color'])

      // The focus ring is drawn on keyboard focus
      await userEvent.tab()
      expect(document.activeElement).toBe(component)
      const componentRing = painted(component)['box-shadow']
      await userEvent.tab()
      expect(document.activeElement).toBe(native)
      expect(componentRing).not.toBe('none')
      expect(painted(native)['box-shadow']).toBe(componentRing)
    },
  )
})

describe('a Card that keeps the scheme above it', () => {
  it.each([
    ['light', 'rgb(197, 252, 232)'],
    ['dark', 'rgb(6, 35, 26)'],
  ] as const)('tints the added text of the comparison view for %s', async (scheme, expected) => {
    await render(
      <KitProvider scheme={scheme}>
        <Card data-testid="pane" className={readOnlyPane}>
          <ins data-testid="ins">added</ins>
        </Card>
      </KitProvider>,
    )
    const pane = document.querySelector('[data-testid="pane"]')!
    expect(pane.hasAttribute('data-scheme')).toBe(false)
    expect(getComputedStyle(document.querySelector('[data-testid="ins"]')!).backgroundColor).toBe(
      expected,
    )
  })

  it('follows a Card that flips the scheme below it', async () => {
    await render(
      <KitProvider scheme="dark">
        <Card scheme="light">
          <Card data-testid="pane" className={readOnlyPane}>
            <ins data-testid="ins">added</ins>
          </Card>
        </Card>
      </KitProvider>,
    )
    expect(getComputedStyle(document.querySelector('[data-testid="ins"]')!).backgroundColor).toBe(
      'rgb(197, 252, 232)',
    )
  })
})
