import {semantic} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import {AddIcon} from '@sanity/icons/Add'
import {SearchIcon} from '@sanity/icons/Search'
import {type ReactNode} from 'react'
import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page, userEvent} from 'vitest/browser'

import {
  Avatar,
  AvatarCounter,
  AvatarStack,
  Box,
  Button,
  Card,
  KitRoot,
  Menu,
  MenuButton,
  MenuItem,
  TextInput,
} from '..'

// The numbers below were measured on `@sanity/ui` 4.4.16 (v4) in the same browser, with the
// Studio theme, rendering the same props. A geometry test cannot import v4 here, so they are
// constants. Where a width depends on the font (a label), the test compares a difference between
// two buttons that have the same label, so only v4's icon box is measured.

const FONT_SIZES = [0, 1, 2, 3]

function rect(element: Element | null | undefined, parent?: Element | null) {
  if (!element) throw new Error('No element to measure')
  const box = element.getBoundingClientRect()
  const origin = parent?.getBoundingClientRect()
  return {
    x: Math.round(box.x - (origin?.x ?? 0)),
    y: Math.round(box.y - (origin?.y ?? 0)),
    width: Math.round(box.width),
    height: Math.round(box.height),
  }
}

function Stage(props: {children: ReactNode}) {
  return (
    <KitRoot>
      <div style={{display: 'grid', gap: 8, justifyItems: 'start', padding: 16, width: 400}}>
        {props.children}
      </div>
    </KitRoot>
  )
}

describe('buttons are as wide as v4', () => {
  // v4 trims an icon like `Text` does, so the icon box is the icon minus twice the trim:
  // [17, 21, 25, 29] minus [10, 12, 14, 16]
  const V4_ICON_ONLY_WIDTH = [31, 33, 35, 37]
  const V4_ICON_COLUMN_X = [7, 6, 5, 4]
  const V4_ICON_BOX_GROWTH = [19, 21, 23, 25]

  test('an icon-only button, and where its icon sits', async () => {
    void render(
      <Stage>
        {FONT_SIZES.map((fontSize) => (
          <Button
            key={fontSize}
            data-testid={`icon-${fontSize}`}
            fontSize={fontSize}
            icon={AddIcon}
          />
        ))}
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    for (const fontSize of FONT_SIZES) {
      const button = document.querySelector(`[data-testid="icon-${fontSize}"]`)
      expect(rect(button).width).toBe(V4_ICON_ONLY_WIDTH[fontSize])
      expect(rect(button?.querySelector('svg'), button).x).toBe(V4_ICON_COLUMN_X[fontSize])
    }
  })

  test('an icon, an icon on the right and both add the width of the icon box to the text', async () => {
    void render(
      <Stage>
        {FONT_SIZES.map((fontSize) => (
          <div key={fontSize} style={{display: 'flex', gap: 8}}>
            <Button data-testid={`text-${fontSize}`} fontSize={fontSize} text="Label" />
            <Button
              data-testid={`left-${fontSize}`}
              fontSize={fontSize}
              icon={AddIcon}
              text="Label"
            />
            <Button
              data-testid={`right-${fontSize}`}
              fontSize={fontSize}
              iconRight={AddIcon}
              text="Label"
            />
            <Button
              data-testid={`both-${fontSize}`}
              fontSize={fontSize}
              icon={AddIcon}
              iconRight={AddIcon}
              text="Label"
            />
          </div>
        ))}
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    const width = (name: string) => rect(document.querySelector(`[data-testid="${name}"]`)).width
    for (const fontSize of FONT_SIZES) {
      const text = width(`text-${fontSize}`)
      expect(width(`left-${fontSize}`) - text).toBe(V4_ICON_BOX_GROWTH[fontSize])
      expect(width(`right-${fontSize}`) - text).toBe(V4_ICON_BOX_GROWTH[fontSize])
      expect(width(`both-${fontSize}`) - text).toBe(V4_ICON_BOX_GROWTH[fontSize] * 2)
    }
  })
})

describe('a text input icon is as large as in v4', () => {
  const V4_ICON_SIZE = [17, 21, 25, 29]
  const V4_ICON_X = [7, 6, 5, 4]
  const V4_TEXT_X = [31, 33, 35, 37]
  const V4_HEIGHT = [31, 33, 35, 37]

  test('on the left and on the right, in the slots of the field', async () => {
    void render(
      <Stage>
        {FONT_SIZES.map((fontSize) => (
          <div key={fontSize} data-testid={`field-${fontSize}`} style={{width: 346}}>
            <TextInput fontSize={fontSize} icon={SearchIcon} iconRight={AddIcon} />
          </div>
        ))}
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    for (const fontSize of FONT_SIZES) {
      const field = document.querySelector(
        `[data-testid="field-${fontSize}"] [data-ui="TextInput"]`,
      )
      const [left, right] = Array.from(field?.querySelectorAll('svg') ?? [])
      expect(rect(field).height).toBe(V4_HEIGHT[fontSize])
      expect(rect(left, field)).toMatchObject({
        x: V4_ICON_X[fontSize],
        width: V4_ICON_SIZE[fontSize],
        height: V4_ICON_SIZE[fontSize],
      })
      expect(rect(right, field)).toMatchObject({
        x: 346 - V4_ICON_X[fontSize] - V4_ICON_SIZE[fontSize],
        width: V4_ICON_SIZE[fontSize],
      })
      expect(rect(field?.querySelector('input'), field).x).toBe(V4_TEXT_X[fontSize])
    }
  })
})

describe('cards are laid out as in v4', () => {
  test('a border is a real border: it takes room and the children sit inside it', async () => {
    void render(
      <Stage>
        <div style={{width: 368}}>
          <Card border data-testid="border" padding={3} radius={2}>
            <Box data-testid="child" style={{height: 20}} />
          </Card>
        </div>
        <div style={{width: 368}}>
          <Card borderBottom borderTop data-testid="sides" padding={3}>
            <Box data-testid="side-child" style={{height: 20}} />
          </Card>
        </div>
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    const card = document.querySelector('[data-testid="border"]')
    // v4: 1 + 12 + 20 + 12 + 1 high, the child 13px in and 342px wide
    expect(rect(card)).toMatchObject({width: 368, height: 46})
    expect(rect(document.querySelector('[data-testid="child"]'), card)).toMatchObject({
      x: 13,
      y: 13,
      width: 342,
    })
    expect(getComputedStyle(card!).borderTopWidth).toBe('1px')
    expect(getComputedStyle(card!).boxShadow).toBe('none')

    const sides = document.querySelector('[data-testid="sides"]')
    expect(rect(sides).height).toBe(46)
    expect(getComputedStyle(sides!).borderLeftWidth).toBe('0px')
    expect(rect(document.querySelector('[data-testid="side-child"]'), sides)).toMatchObject({
      x: 12,
      y: 13,
      width: 344,
    })
  })

  test('a card may shrink below its content', async () => {
    void render(
      <Stage>
        <div style={{display: 'flex', flexDirection: 'column', height: 50, width: 100}}>
          <Card data-testid="shrink" padding={3}>
            <div style={{height: 400, width: 400}} />
          </Card>
        </div>
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    const card = document.querySelector('[data-testid="shrink"]')!
    expect(rect(card)).toMatchObject({width: 100, height: 50})
    expect(getComputedStyle(card).minHeight).toBe('0px')
    expect(getComputedStyle(card).minWidth).toBe('0px')
  })

  test('a button card fills the width it has, in a column and in a row', async () => {
    void render(
      <Stage>
        <div style={{display: 'flex', flexDirection: 'column', width: 300}}>
          <Card as="button" data-testid="column" padding={3}>
            <Box style={{height: 20}} />
          </Card>
        </div>
        <div style={{display: 'flex', width: 300}}>
          <Card as="button" data-testid="row" padding={3}>
            <Box style={{height: 20, width: 40}} />
          </Card>
        </div>
        <div style={{display: 'flex', width: 300}}>
          <Card as="a" data-testid="link" href="/" padding={3}>
            <Box style={{height: 20, width: 40}} />
          </Card>
        </div>
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(rect(document.querySelector('[data-testid="column"]'))).toMatchObject({
      width: 300,
      height: 44,
    })
    expect(rect(document.querySelector('[data-testid="row"]')).width).toBe(300)
    // Only a button card fills; a link is as wide as its content
    expect(rect(document.querySelector('[data-testid="link"]')).width).toBe(64)
  })
})

describe('menu rows have the colours of the tone', () => {
  function Rows() {
    return (
      <KitRoot>
        <MenuButton
          button={<button type="button">Open</button>}
          id="rows"
          menu={
            <Menu>
              <MenuItem text="First" />
              <MenuItem icon={AddIcon} text="Plain" />
              <MenuItem text="Danger" tone="critical" />
              <MenuItem selected text="Chosen" />
              <MenuItem as="a" href="/docs" pressed text="Link" />
            </Menu>
          }
        />
        <div
          data-testid="selected-probe"
          style={{
            backgroundColor: semantic['--sanity-color-selectable-default-selected-bg'],
            color: semantic['--sanity-color-selectable-default-selected-fg'],
          }}
        />
        <div
          data-testid="icon-probe"
          style={{color: semantic['--sanity-color-selectable-default-selected-icon']}}
        />
        <div
          data-testid="critical-probe"
          style={{
            backgroundColor: semantic['--sanity-color-selectable-critical-selected-bg'],
            color: semantic['--sanity-color-selectable-critical-selected-fg'],
          }}
        />
        <div
          data-testid="pressed-probe"
          style={{backgroundColor: semantic['--sanity-color-selectable-default-pressed-bg']}}
        />
      </KitRoot>
    )
  }

  const row = (name: string) =>
    Array.from(document.querySelectorAll('[data-ui="MenuItem"]')).find((item) =>
      item.textContent?.includes(name),
    ) as HTMLElement
  const probe = (id: string) => getComputedStyle(document.querySelector(`[data-testid="${id}"]`)!)

  test('the highlighted row has the selected fill of its tone, and --card-* vars that say so', async () => {
    await render(<Rows />)
    await page.getByRole('button', {name: 'Open'}).click()
    await new Promise((resolve) => setTimeout(resolve, 300))

    await userEvent.hover(row('Plain'))
    await new Promise((resolve) => setTimeout(resolve, 100))
    const plain = getComputedStyle(row('Plain'))
    expect(row('Plain')).toHaveAttribute('data-highlighted')
    expect(plain.backgroundColor).toBe(probe('selected-probe').backgroundColor)
    expect(plain.color).toBe(probe('selected-probe').color)
    expect(plain.getPropertyValue('--card-bg-color').trim()).not.toBe('')
    // What is inside the row follows the vars: the icon takes the icon colour of the fill
    expect(getComputedStyle(row('Plain').querySelector('svg')!).color).toBe(
      probe('icon-probe').color,
    )

    await userEvent.hover(row('Danger'))
    await new Promise((resolve) => setTimeout(resolve, 100))
    expect(getComputedStyle(row('Danger')).backgroundColor).toBe(
      probe('critical-probe').backgroundColor,
    )
    expect(getComputedStyle(row('Danger')).color).toBe(probe('critical-probe').color)
  })

  test('a selected row and a pressed link have the fills of those states', async () => {
    await render(<Rows />)
    await page.getByRole('button', {name: 'Open'}).click()
    await new Promise((resolve) => setTimeout(resolve, 300))
    await userEvent.hover(row('Plain'))
    await new Promise((resolve) => setTimeout(resolve, 100))

    expect(getComputedStyle(row('Chosen')).backgroundColor).toBe(
      probe('selected-probe').backgroundColor,
    )
    expect(getComputedStyle(row('Link')).backgroundColor).toBe(
      probe('pressed-probe').backgroundColor,
    )
  })

  test('a row at rest has the enabled colours and still sets the vars', async () => {
    await render(<Rows />)
    await page.getByRole('button', {name: 'Open'}).click()
    await new Promise((resolve) => setTimeout(resolve, 300))
    await userEvent.hover(row('Danger'))
    await new Promise((resolve) => setTimeout(resolve, 100))

    const rest = getComputedStyle(row('First'))
    expect(row('First')).not.toHaveAttribute('data-highlighted')
    expect(rest.getPropertyValue('--card-fg-color').trim()).not.toBe('')
    expect(rest.color).not.toBe(probe('selected-probe').color)
    expect(rest.backgroundColor).not.toBe(probe('selected-probe').backgroundColor)
  })
})

describe('an avatar stack sizes what it holds', () => {
  // v4: avatars and the counter of size 0 are 19px high
  test('a counter in a stack of size 0 is as high as the avatars, and no narrower', async () => {
    void render(
      <Stage>
        <AvatarStack data-testid="stack" size={0}>
          <Avatar initials="A" />
          <Avatar initials="B" />
          <AvatarCounter count={3} />
        </AvatarStack>
      </Stage>,
    )
    await new Promise((resolve) => setTimeout(resolve, 100))
    const stack = document.querySelector('[data-testid="stack"]')!
    const [first, second] = Array.from(stack.querySelectorAll('[data-ui="Avatar"]'))
    const counter = stack.querySelector('[data-ui="AvatarCounter"]')
    expect(rect(first)).toMatchObject({width: 19, height: 19})
    expect(rect(second)).toMatchObject({width: 19, height: 19})
    expect(rect(counter).height).toBe(19)
    expect(rect(counter).width).toBeGreaterThanOrEqual(19)
  })
})
