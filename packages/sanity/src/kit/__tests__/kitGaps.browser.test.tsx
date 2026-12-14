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
  Button,
  Card,
  Icon,
  KitRoot,
  Menu,
  MenuItem,
  Portal,
  PortalProvider,
  Tab,
  TabList,
  Text,
  TextInput,
  ToastProvider,
  useToast,
} from '..'

// The numbers below were measured on `@sanity/ui` 4.4.16 (v4) in the same browser, with the
// Studio theme, rendering the same props, as in `v4Parity.browser.test.tsx`.

const wait = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms))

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

function byId(id: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
  if (!element) throw new Error(`No element with the test id ${id}`)
  return element
}

const style = (id: string) => getComputedStyle(byId(id))

function Stage(props: {children: ReactNode; scheme?: 'light' | 'dark'}) {
  return (
    <KitRoot scheme={props.scheme} syncDocument={false}>
      <div style={{display: 'grid', gap: 8, justifyItems: 'start', padding: 16, width: 400}}>
        {props.children}
      </div>
    </KitRoot>
  )
}

/** The channels of an `rgb()` colour, to compare colours that are a rounding step apart. */
function channels(color: string): number[] {
  return (color.match(/[\d.]+/g) ?? []).map(Number)
}

function expectColor(actual: string, expected: string) {
  const [a, e] = [channels(actual), channels(expected)]
  expect(a).toHaveLength(e.length)
  a.forEach((channel, index) => expect(Math.abs(channel - (e[index] ?? 0))).toBeLessThanOrEqual(2))
}

describe('text and icon tones', () => {
  test('a toned text is the foreground of the tone, and muted the muted foreground of the tone', async () => {
    void render(
      <Stage>
        {(['critical', 'caution', 'positive'] as const).map((tone) => (
          <div key={tone} style={{display: 'flex', gap: 8}}>
            <Card data-testid={`card-${tone}`} padding={2} tone={tone}>
              <Text data-testid={`inherits-${tone}`} size={1}>
                Text
              </Text>
              <Text data-testid={`inherits-muted-${tone}`} muted size={1}>
                Text
              </Text>
            </Card>
            <Card padding={2}>
              <Text data-testid={`toned-${tone}`} size={1} tone={tone}>
                Text
              </Text>
              <Text data-testid={`toned-muted-${tone}`} muted size={1} tone={tone}>
                Text
              </Text>
              <Icon data-testid={`icon-${tone}`} icon={AddIcon} tone={tone} />
              <Icon data-testid={`icon-muted-${tone}`} icon={AddIcon} muted tone={tone} />
              <Text size={1} tone={tone}>
                <Icon data-testid={`icon-below-${tone}`} icon={AddIcon} />
              </Text>
            </Card>
          </div>
        ))}
      </Stage>,
    )
    await wait()
    for (const tone of ['critical', 'caution', 'positive']) {
      expect(style(`toned-${tone}`).color).toBe(style(`inherits-${tone}`).color)
      expect(style(`toned-muted-${tone}`).color).toBe(style(`inherits-muted-${tone}`).color)
      expect(style(`toned-${tone}`).color).not.toBe(style(`toned-muted-${tone}`).color)
      expect(style(`icon-${tone}`).color).toBe(style(`inherits-${tone}`).color)
      expect(style(`icon-muted-${tone}`).color).toBe(style(`inherits-muted-${tone}`).color)
      // An icon below a toned text follows the tone
      expect(style(`icon-below-${tone}`).color).toBe(style(`inherits-${tone}`).color)
    }
    // The tone's text is not the vivid icon colour, as v4 and `ui5` have it
    expect(style('toned-critical').color).not.toBe(style('toned-caution').color)
  })
})

describe('a portal outside the root', () => {
  test('carries the colours, the focus ring and the scheme of the root it was opened from', async () => {
    void render(
      <Stage scheme="dark">
        <div data-testid="inside">Inside</div>
        <PortalProvider>
          <Portal>
            <div data-testid="outside">Outside</div>
          </Portal>
        </PortalProvider>
      </Stage>,
    )
    await wait()
    const outside = byId('outside')
    expect(outside.closest('[data-ui="KitRoot"]')?.parentElement).toBe(document.body)
    for (const name of [
      '--card-bg-color',
      '--card-fg-color',
      '--card-focus-ring-color',
      '--card-badge-primary-bg-color',
    ]) {
      expect(getComputedStyle(outside).getPropertyValue(name)).not.toBe('')
      expect(getComputedStyle(outside).getPropertyValue(name)).toBe(
        getComputedStyle(byId('inside')).getPropertyValue(name),
      )
    }
    expect(getComputedStyle(outside).colorScheme).toBe('dark')
    // The wrapper takes no part in layout
    expect(getComputedStyle(outside.closest('[data-ui="KitRoot"]')!).display).toBe('contents')
  })

  test('follows the system scheme when the root it was opened from does', async () => {
    void render(
      <Stage>
        <PortalProvider>
          <Portal>
            <div data-testid="outside-system">Outside</div>
          </Portal>
        </PortalProvider>
      </Stage>,
    )
    await wait()
    const wrapper = byId('outside-system').closest('[data-ui="KitRoot"]')
    expect(wrapper?.parentElement).toBe(document.body)
    expect(wrapper).not.toHaveAttribute('data-scheme')
  })
})

describe('the keyboard row of a virtual list', () => {
  test('a button and a card that is a button show their hover colours for `data-hovered`', async () => {
    void render(
      <Stage>
        <Card data-testid="card-rest" as="button" padding={2} tone="default">
          Row
        </Card>
        <Card data-hovered="" data-testid="card-marked" as="button" padding={2} tone="default">
          Row
        </Card>
        <Card data-testid="card-pointer" as="button" padding={2} tone="default">
          Row
        </Card>
        <Button data-testid="button-rest" mode="bleed" text="Row" />
        <Button data-hovered="" data-testid="button-marked" mode="bleed" text="Row" />
        <Button data-testid="button-pointer" mode="bleed" text="Row" />
        <Button data-hovered="" data-testid="solid-marked" text="Row" tone="primary" />
        <Button data-testid="solid-pointer" text="Row" tone="primary" />
        <Card data-hovered="" data-testid="plain-marked" padding={2} />
        <Card data-testid="plain-rest" padding={2} />
      </Stage>,
    )
    await wait()
    await userEvent.hover(page.getByTestId('card-pointer'))
    const cardPointer = style('card-pointer').backgroundColor
    await userEvent.hover(page.getByTestId('button-pointer'))
    const buttonPointer = style('button-pointer').backgroundColor
    await userEvent.hover(page.getByTestId('solid-pointer'))
    const solidPointer = style('solid-pointer').backgroundColor

    expect(style('card-marked').backgroundColor).toBe(cardPointer)
    expect(style('card-marked').backgroundColor).not.toBe(style('card-rest').backgroundColor)
    expect(style('button-marked').backgroundColor).toBe(buttonPointer)
    expect(style('button-marked').backgroundColor).not.toBe(style('button-rest').backgroundColor)
    expect(style('solid-marked').backgroundColor).toBe(solidPointer)
    expect(style('solid-marked').color).toBe(style('solid-pointer').color)
    // A card that is not a button or a link has no states, as in v4
    expect(style('plain-marked').backgroundColor).toBe(style('plain-rest').backgroundColor)
  })
})

describe('a row that is a link component, as the structure lists render their documents', () => {
  function RowLink(props: React.ComponentProps<'a'>) {
    return <a {...props} />
  }

  test('shows the keyboard row and the selected row in the colours of a link card', async () => {
    void render(
      <Stage>
        <Card as={RowLink} data-as="a" data-testid="row-rest" href="/" padding={2}>
          Row
        </Card>
        <Card
          as={RowLink}
          data-as="a"
          data-hovered=""
          data-testid="row-marked"
          href="/"
          padding={2}
        >
          Row
        </Card>
        <Card as={RowLink} data-as="a" data-testid="row-pointer" href="/" padding={2}>
          Row
        </Card>
        <Card as={RowLink} data-as="a" data-testid="row-selected" href="/" padding={2} selected>
          Row
        </Card>
      </Stage>,
    )
    await wait()
    await userEvent.hover(page.getByTestId('row-pointer'))
    expect(style('row-marked').backgroundColor).toBe(style('row-pointer').backgroundColor)
    expect(style('row-marked').backgroundColor).not.toBe(style('row-rest').backgroundColor)
    expect(style('row-selected').backgroundColor).not.toBe(style('row-rest').backgroundColor)
  })
})

describe('bleed buttons on tinted cards', () => {
  test('have the background of the card, and the text colours of its tone', async () => {
    void render(
      <Stage>
        {(['default', 'caution', 'critical'] as const).map((tone) => (
          <Card data-testid={`card-${tone}`} key={tone} padding={2} tone={tone}>
            <Button data-testid={`bleed-${tone}`} mode="bleed" text="Dismiss" />
            <Button data-testid={`primary-${tone}`} mode="bleed" text="Open" tone="primary" />
          </Card>
        ))}
      </Stage>,
    )
    await wait()
    for (const tone of ['default', 'caution', 'critical']) {
      expect(style(`bleed-${tone}`).backgroundColor).toBe(style(`card-${tone}`).backgroundColor)
      expect(style(`primary-${tone}`).backgroundColor).toBe(style(`card-${tone}`).backgroundColor)
    }
    // v4 on the same cards: caution text rgb(101, 57, 18), critical text rgb(139, 31, 24)
    expectColor(style('bleed-caution').color, 'rgb(101, 57, 18)')
    expectColor(style('bleed-critical').color, 'rgb(139, 31, 24)')
    expect(style('primary-caution').color).not.toBe(style('bleed-caution').color)

    // On a card of its own tone, the theme's hover background is the card's: the text still changes
    await userEvent.hover(page.getByTestId('bleed-default'))
    expect(style('bleed-default').backgroundColor).not.toBe(style('card-default').backgroundColor)
  })
})

describe('a card that is selected', () => {
  test('shows it only as a button or a link', async () => {
    void render(
      <Stage>
        <Card data-testid="div-rest" padding={2} tone="primary" />
        <Card data-testid="div-selected" padding={2} selected tone="primary" />
        <Card as="button" data-testid="button-rest" padding={2} tone="primary" />
        <Card as="button" data-testid="button-selected" padding={2} selected tone="primary" />
        <Card as="a" data-testid="link-selected" href="/" padding={2} selected tone="primary" />
      </Stage>,
    )
    await wait()
    expect(style('div-selected').backgroundColor).toBe(style('div-rest').backgroundColor)
    expect(style('div-selected').color).toBe(style('div-rest').color)
    expect(style('button-selected').backgroundColor).not.toBe(style('button-rest').backgroundColor)
    expect(style('link-selected').backgroundColor).toBe(style('button-selected').backgroundColor)
  })
})

describe('text inputs are as high as v4 with a responsive font size, a clear button and no border', () => {
  const V4_HEIGHT = [31, 33, 35, 37]

  test('a responsive font size and padding trim as a single value does', async () => {
    void render(
      <Stage>
        {[0, 1, 2, 3].map((fontSize) => (
          <div key={fontSize} style={{width: 300}}>
            <TextInput data-testid={`array-${fontSize}`} fontSize={[fontSize, fontSize]} />
            <TextInput
              data-testid={`both-${fontSize}`}
              fontSize={[fontSize, fontSize, fontSize]}
              padding={[3, 3, 3]}
            />
            <TextInput border={false} data-testid={`borderless-${fontSize}`} fontSize={fontSize} />
          </div>
        ))}
      </Stage>,
    )
    await wait()
    for (const fontSize of [0, 1, 2, 3]) {
      for (const name of ['array', 'both', 'borderless']) {
        const field = byId(`${name}-${fontSize}`).closest('[data-ui="TextInput"]')
        expect(rect(field).height).toBe(V4_HEIGHT[fontSize])
      }
    }
  })

  test('the clear button hangs inside the field as v4 draws it', async () => {
    // v4, in a 300px field with text: the field is 33 and 35 high, the button 25 and 27 square, 4px
    // from the top and the right, and its icon the 21 and 25 of the text sizes
    void render(
      <Stage>
        {[1, 2].map((fontSize) => (
          <div data-testid={`clear-${fontSize}`} key={fontSize} style={{width: 300}}>
            <TextInput
              border={false}
              clearButton
              fontSize={fontSize}
              icon={SearchIcon}
              onChange={() => {}}
              value="abc"
            />
          </div>
        ))}
      </Stage>,
    )
    await wait()
    const V4 = {
      1: {field: 33, button: 25, icon: 21, x: 271},
      2: {field: 35, button: 27, icon: 25, x: 269},
    }
    for (const fontSize of [1, 2] as const) {
      const wrapper = byId(`clear-${fontSize}`)
      const field = wrapper.querySelector('[data-ui="TextInput"]')
      const button = wrapper.querySelector('[data-qa="clear-button"]')
      const expected = V4[fontSize]
      expect(rect(field).height).toBe(expected.field)
      expect(rect(button, wrapper)).toMatchObject({
        x: expected.x,
        y: 4,
        width: expected.button,
        height: expected.button,
      })
      expect(rect(button?.querySelector('svg')).width).toBe(expected.icon)
    }
  })
})

describe('menu rows and tabs are as large as v4', () => {
  test('a row with text and icons is 33px high, with the icon at 6px', async () => {
    void render(
      <Stage>
        <Menu>
          <MenuItem data-testid="text" text="One" />
          <MenuItem data-testid="icon" icon={AddIcon} text="Two" />
          <MenuItem data-testid="both" icon={AddIcon} iconRight={AddIcon} text="Three" />
        </Menu>
      </Stage>,
    )
    await wait()
    for (const name of ['text', 'icon', 'both']) expect(rect(byId(name)).height).toBe(33)
    const icon = byId('icon')
    expect(rect(icon.querySelector('svg'), icon)).toMatchObject({x: 6, y: 6, width: 21, height: 21})
  })

  test('a tab is 25px high, and an icon adds its box and the gap', async () => {
    void render(
      <Stage>
        <TabList>
          <Tab aria-controls="panel" data-testid="plain" id="plain" label="Third" selected />
          <Tab aria-controls="panel" data-testid="icon" icon={AddIcon} id="icon" label="Third" />
        </TabList>
      </Stage>,
    )
    await wait()
    expect(rect(byId('plain')).height).toBe(25)
    expect(rect(byId('icon')).height).toBe(25)
    // v4: a 9px icon box and a 12px gap
    expect(rect(byId('icon')).width - rect(byId('plain')).width).toBe(21)
  })
})

describe('an avatar stack is laid out as in v4', () => {
  test('puts the counter first, keeps the last avatars, and pulls each box back over the one before', async () => {
    void render(
      <Stage>
        <div data-testid="stack-box" style={{width: 300}}>
          <AvatarStack maxLength={2} size={1}>
            <Avatar color="blue" initials="AA" />
            <Avatar color="red" initials="BB" />
            <Avatar color="green" initials="CC" />
            <Avatar color="purple" initials="DD" />
          </AvatarStack>
        </div>
        <div data-testid="sized-box" style={{width: 300}}>
          <AvatarStack size={2}>
            <Avatar initials="A" />
            <Avatar initials="B" />
            <AvatarCounter count={3} />
          </AvatarStack>
        </div>
      </Stage>,
    )
    await wait()
    const box = byId('stack-box')
    const items = Array.from(box.querySelectorAll('[data-ui="Avatar"], [data-ui="AvatarCounter"]'))
    expect(items.map((item) => `${item.getAttribute('data-ui')}:${item.textContent}`)).toEqual([
      'AvatarCounter:3',
      'Avatar:DD',
    ])
    // v4: the counter at 0, the avatar 21px in, both 25px square, the stack as wide as its parent
    expect(rect(items[0], box)).toMatchObject({x: 0, y: 0, width: 25, height: 25})
    expect(rect(items[1], box)).toMatchObject({x: 21, y: 0, width: 25, height: 25})
    expect(rect(box.firstElementChild)).toMatchObject({width: 300, height: 25})

    const sized = byId('sized-box')
    const [first, second, counter] = Array.from(
      sized.querySelectorAll('[data-ui="Avatar"], [data-ui="AvatarCounter"]'),
    )
    // v4, size 2: 33px avatars, 8px closer
    expect(rect(second, sized).x - rect(first, sized).x).toBe(25)
    expect(rect(counter, sized).x - rect(second, sized).x).toBe(25)
  })
})

describe('toasts', () => {
  function PushToast() {
    const toast = useToast()
    return <Button text="Push" onClick={() => toast.push({title: 'Saved', status: 'success'})} />
  }

  test('show at the bottom right of the viewport, as in v4', async () => {
    void render(
      <KitRoot syncDocument={false}>
        <ToastProvider>
          <PushToast />
        </ToastProvider>
      </KitRoot>,
    )
    await userEvent.click(page.getByRole('button', {name: 'Push'}))
    // UI SDK also copies the title into its announcer, clipped to a pixel; measure the toast's own
    const toastTitle = () =>
      Array.from(document.querySelectorAll<HTMLElement>('body *')).find(
        (element) =>
          element.textContent === 'Saved' &&
          element.childElementCount === 0 &&
          element.getBoundingClientRect().width > 1,
      )
    await expect.poll(() => toastTitle() !== undefined).toBe(true)
    const rect = toastTitle()!.getBoundingClientRect()
    expect(rect.left).toBeGreaterThan(window.innerWidth / 2)
    expect(rect.bottom).toBeGreaterThan(window.innerHeight / 2)
  })

  test('let clicks through the region to the page, as in v4, while the toasts take them', async () => {
    void render(
      <KitRoot syncDocument={false}>
        <ToastProvider>
          <PushToast />
        </ToastProvider>
      </KitRoot>,
    )
    await userEvent.click(page.getByRole('button', {name: 'Push'}))
    const region = () => document.querySelector<HTMLElement>('[data-slot="toast-region"]')
    await expect.poll(() => region()?.querySelector('[data-slot="toast"]') ?? null).not.toBeNull()
    expect(getComputedStyle(region()!).pointerEvents).toBe('none')
    expect(getComputedStyle(region()!.querySelector('[data-slot="toast"]')!).pointerEvents).toBe(
      'auto',
    )
  })
})
