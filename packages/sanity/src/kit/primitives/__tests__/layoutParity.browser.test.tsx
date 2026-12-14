import {AddIcon} from '@sanity/icons/Add'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {Badge, Box, Button, Card, Flex, KitRoot, Stack, Text, VStack} from '../..'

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

describe('Button sits in a line as in v4', () => {
  test('an icon-only button is an inline flex box aligned to the top of its line, not on the baseline', async () => {
    await render(
      <KitRoot>
        <div data-testid="line">
          before <Button data-testid="icon-only" icon={AddIcon} mode="bleed" /> after
        </div>
        <div data-testid="text-line">
          before <Button data-testid="text" text="Label" /> after
        </div>
      </KitRoot>,
    )
    const button = byId('icon-only')
    expect(style(button).display).toBe('inline-flex')
    expect(style(button).verticalAlign).toBe('top')
    const line = byId('line').getBoundingClientRect()
    const rect = button.getBoundingClientRect()
    expect(rect.top).toBe(line.top)
    expect(line.height).toBe(rect.height)

    const textRect = byId('text').getBoundingClientRect()
    expect(textRect.top).toBe(byId('text-line').getBoundingClientRect().top)
  })

  test('the content of a button with a set width fills it and centres its content', async () => {
    await render(
      <KitRoot>
        <Button data-testid="wide" text="Label" xstyle={{width: 200}} />
      </KitRoot>,
    )
    const button = byId('wide')
    const content = button.firstElementChild as HTMLElement
    expect(button.getBoundingClientRect().width).toBe(200)
    expect(content.getBoundingClientRect().width).toBe(200)
  })

  test('width="fill" is a block as wide as its parent', async () => {
    await render(
      <KitRoot>
        <div style={{width: 300}}>
          <Button data-testid="fill" text="Label" width="fill" />
        </div>
      </KitRoot>,
    )
    expect(style(byId('fill')).display).toBe('block')
    expect(byId('fill').getBoundingClientRect().width).toBe(300)
  })
})

describe('a disabled Card fades what is in it, as in v4', () => {
  function Rows() {
    return (
      <KitRoot>
        <Card as="button" data-testid="enabled" padding={2}>
          <Text data-testid="enabled-text" size={1}>
            Name
          </Text>
          <Badge data-testid="enabled-badge" tone="critical">
            Unauthorized
          </Badge>
        </Card>
        <Card as="button" disabled data-testid="disabled" padding={2}>
          <Text data-testid="disabled-text" size={1}>
            Name
          </Text>
          <Badge data-testid="disabled-badge" tone="critical">
            Unauthorized
          </Badge>
        </Card>
      </KitRoot>
    )
  }

  test('the text and the badge take the colours of the disabled state, not the ones at rest', async () => {
    await render(<Rows />)
    const enabledText = style(byId('enabled-text')).color
    const disabledText = style(byId('disabled-text')).color
    expect(disabledText).not.toBe(enabledText)

    const enabledBadge = style(byId('enabled-badge'))
    const disabledBadge = style(byId('disabled-badge'))
    expect(disabledBadge.color).not.toBe(enabledBadge.color)
    expect(disabledBadge.backgroundColor).not.toBe(enabledBadge.backgroundColor)
    // v4 fades the badge to the same foreground as the text
    expect(disabledBadge.color).toBe(disabledText)
    expect(style(byId('disabled')).cursor).toBe('default')
  })
})
