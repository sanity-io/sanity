import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {Box, Card, Flex, KitRoot, Stack, VStack} from '../..'

const style = (element: Element) => getComputedStyle(element)

const COLUMN_300 = {height: 300, display: 'flex', flexDirection: 'column'} as const

function byId(id: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (!element) throw new Error(`No element with test id ${id}`)
  return element
}

describe('Box height, as in v4 (stretch is stretch, fill is 100%)', () => {
  test('height="fill" is as high as a parent with a set height, and height="stretch" is too', async () => {
    await render(
      <KitRoot>
        <div style={{height: 300}}>
          <Box data-testid="fill" height="fill" />
        </div>
        <div style={{height: 200}}>
          <Box data-testid="stretch" height="stretch" />
        </div>
      </KitRoot>,
    )
    expect(byId('fill').getBoundingClientRect().height).toBe(300)
    expect(byId('stretch').getBoundingClientRect().height).toBe(200)
  })

  test('height="fill" is 100% of the parent and height="stretch" leaves room for the margins', async () => {
    await render(
      <KitRoot>
        <div style={COLUMN_300}>
          <Box data-testid="fill" height="fill" marginY={2} flexShrink={0} />
        </div>
        <div style={COLUMN_300}>
          <Box data-testid="stretch" height="stretch" marginY={2} flexShrink={0} />
        </div>
      </KitRoot>,
    )
    expect(byId('fill').getBoundingClientRect().height).toBe(300)
    expect(byId('stretch').getBoundingClientRect().height).toBe(300 - 2 * 8)
  })

  test('a responsive height applies each value from its breakpoint', async () => {
    await render(
      <KitRoot>
        <div style={{...COLUMN_300, height: 120}}>
          <Card data-testid="card" height={['fill', 'stretch']} marginY={2} flexShrink={0} />
        </div>
      </KitRoot>,
    )
    // the browser window is wider than the first breakpoint, so `stretch` is the value in use
    expect(window.innerWidth).toBeGreaterThan(360)
    expect(byId('card').getBoundingClientRect().height).toBe(120 - 2 * 8)
  })
})

describe('Stack is a grid, as in v4', () => {
  test('is a one-column grid with rows as high as their content', async () => {
    await render(
      <KitRoot>
        <Stack data-testid="stack" gap={3}>
          <div>one</div>
          <div>two</div>
        </Stack>
      </KitRoot>,
    )
    const stack = style(byId('stack'))
    expect(stack.display).toBe('grid')
    expect(stack.gridAutoRows).toBe('min-content')
    expect(stack.gridTemplateColumns.split(' ')).toHaveLength(1)
    expect(stack.rowGap).toBe('12px')
    expect(stack.minHeight).toBe('0px')
    expect(stack.minWidth).toBe('0px')
  })

  test('keeps the height of its children in a container with a limited height', async () => {
    await render(
      <KitRoot>
        <div style={{height: 100, overflow: 'hidden'}}>
          <Stack data-testid="stack" gap={2} height="fill">
            {['a', 'b', 'c', 'd', 'e'].map((id) => (
              <Box key={id} data-testid={id} style={{height: 40}} />
            ))}
          </Stack>
        </div>
      </KitRoot>,
    )
    const tops = ['a', 'b', 'c', 'd', 'e'].map((id) => byId(id).getBoundingClientRect())
    for (const rect of tops) expect(rect.height).toBe(40)
    for (let i = 1; i < tops.length; i++) {
      expect(tops[i]!.top - tops[i - 1]!.bottom).toBe(8)
    }
  })

  test('VStack stays a flex column', async () => {
    await render(
      <KitRoot>
        <VStack data-testid="vstack" gap={2}>
          <div>one</div>
        </VStack>
        <Flex data-testid="flex" />
      </KitRoot>,
    )
    expect(style(byId('vstack')).display).toBe('flex')
    expect(style(byId('vstack')).flexDirection).toBe('column')
  })

  test('is hidden by the hidden attribute', async () => {
    await render(
      <KitRoot>
        <Stack data-testid="stack" hidden />
      </KitRoot>,
    )
    expect(style(byId('stack')).display).toBe('none')
  })
})
