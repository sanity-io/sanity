import {render, screen} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {Card, KitRoot} from '../..'
import {sx} from '../../sx'
import {baseStyles} from '../layout'
import {channels} from '../layout.styles'
import {
  cardConstants,
  cardDisabled,
  cardInteractive,
  cardPressed,
  cardSelected,
  cardTone,
} from '../tones.styles'
import {classesOf} from './testUtils'

const TONE_VARS = [
  '--card-bg-color',
  '--card-fg-color',
  '--card-muted-fg-color',
  '--card-muted-bg-color',
  '--card-border-color',
  '--card-icon-color',
  '--card-link-color',
  '--card-link-fg-color',
  '--card-code-bg-color',
  '--card-code-fg-color',
  '--card-accent-fg-color',
  '--card-bg2-color',
  '--card-skeleton-color-from',
  '--card-skeleton-color-to',
  '--card-hairline-soft-color',
  '--card-backdrop-color',
]

const SHARED_VARS = [
  '--card-focus-ring-color',
  '--card-code-family',
  '--card-shadow-outline-color',
  '--card-shadow-umbra-color',
  '--card-shadow-penumbra-color',
  '--card-shadow-ambient-color',
  '--card-focus-box-shadow',
  ...['default', 'primary', 'positive', 'caution', 'critical', 'suggest', 'neutral'].flatMap(
    (tone) => ['bg', 'fg', 'dot', 'icon'].map((part) => `--card-badge-${tone}-${part}-color`),
  ),
]

function card(ui: React.ReactElement): HTMLElement {
  const {container} = render(ui)
  const element = container.querySelector('[data-ui="Card"]')
  if (!(element instanceof HTMLElement)) throw new Error('No card rendered')
  return element
}

describe('card colours', () => {
  test.each([
    'default',
    'transparent',
    'primary',
    'suggest',
    'positive',
    'caution',
    'critical',
  ] as const)('the %s tone sets every colour custom property cards expose', (tone) => {
    expect(Object.keys(cardTone[tone])).toEqual(expect.arrayContaining(TONE_VARS))
  })

  test('every tone sets different colours', () => {
    const background = (tone: keyof typeof cardTone) => cardTone[tone]['--card-bg-color']
    const tones = Object.keys(cardTone) as (keyof typeof cardTone)[]
    expect(new Set(tones.map(background)).size).toBe(tones.length)
  })

  test('the root sets the custom properties every tone shares', () => {
    expect(Object.keys(cardConstants.root)).toEqual(expect.arrayContaining(SHARED_VARS))
  })

  test('every tone has hover, press, selected and disabled colours for a card that is a button', () => {
    for (const tone of [
      'default',
      'primary',
      'positive',
      'caution',
      'critical',
      'suggest',
    ] as const) {
      expect(Object.keys(cardInteractive[tone])).toContain('--card-bg-color')
      expect(Object.keys(cardSelected[tone])).toContain('--card-fg-color')
      expect(Object.keys(cardPressed[tone])).toContain('--card-border-color')
      expect(Object.keys(cardDisabled[tone])).toContain('--card-muted-fg-color')
    }
    expect(cardSelected.primary['--card-bg-color']).not.toBe(
      cardSelected.default['--card-bg-color'],
    )
  })
})

describe('Card', () => {
  test('a tone puts its colours on the card, and `inherit` leaves them to the card above', () => {
    const primary = card(<Card tone="primary" />)
    expect(primary.getAttribute('data-tone')).toBe('primary')
    expect(Array.from(primary.classList)).toEqual(
      expect.arrayContaining(classesOf(cardTone.primary)),
    )

    const inherit = card(<Card />)
    expect(inherit.hasAttribute('data-tone')).toBe(false)
    expect(inherit.classList.contains(cardTone.primary['--card-bg-color'])).toBe(false)
    expect(inherit.classList.contains(cardTone.default['--card-bg-color'])).toBe(false)
  })

  test('`neutral` has the colours of `default`', () => {
    const neutral = Array.from(card(<Card tone="neutral" />).classList)
    expect(neutral).toEqual(expect.arrayContaining(classesOf(cardTone.default)))
  })

  test('`scheme` flips the colour scheme of the card and keeps its tone', () => {
    const plain = Array.from(card(<Card tone="critical" />).classList)
    const dark = card(<Card tone="critical" scheme="dark" />)
    expect(dark.getAttribute('data-scheme')).toBe('dark')
    expect(dark.classList.length).toBe(plain.length + 1)
    expect(Array.from(dark.classList)).toEqual(expect.arrayContaining(plain))
    expect(card(<Card scheme="light" />).className).not.toBe(dark.className)
  })

  test('a card that is a button takes the colours of the hover and press states of its tone', () => {
    const button = card(<Card as="button" tone="positive" />)
    expect(button.tagName).toBe('BUTTON')
    expect(button.getAttribute('data-as')).toBe('button')
    expect(Array.from(button.classList)).toEqual(
      expect.arrayContaining(classesOf(cardInteractive.positive)),
    )
    expect(Array.from(card(<Card tone="positive" />).classList)).not.toEqual(
      expect.arrayContaining(classesOf(cardInteractive.positive)),
    )
  })

  test('`tone="inherit"` takes the states of the card above', () => {
    const {container} = render(
      <Card tone="critical">
        <Card as="button" data-testid="inner" />
      </Card>,
    )
    const inner = container.querySelector('[data-testid="inner"]')
    expect(Array.from(inner?.classList ?? [])).toEqual(
      expect.arrayContaining(classesOf(cardInteractive.critical)),
    )
  })

  test('selected, pressed and disabled use the colours of their state', () => {
    const selected = card(<Card as="button" selected tone="primary" />)
    expect(selected.hasAttribute('data-selected')).toBe(true)
    expect(Array.from(selected.classList)).toEqual(
      expect.arrayContaining(classesOf(cardSelected.primary)),
    )
    const pressed = card(<Card as="button" pressed />)
    expect(pressed.hasAttribute('data-pressed')).toBe(true)
    expect(Array.from(pressed.classList)).toEqual(
      expect.arrayContaining(classesOf(cardPressed.default)),
    )
    const disabled = card(<Card as="button" disabled tone="caution" />)
    expect(disabled).toBeDisabled()
    expect(Array.from(disabled.classList)).toEqual(
      expect.arrayContaining(classesOf(cardDisabled.caution)),
    )
    expect(Array.from(disabled.classList)).not.toEqual(
      expect.arrayContaining(classesOf(cardInteractive.caution)),
    )
    expect(card(<Card disabled />).hasAttribute('data-disabled')).toBe(true)
  })

  test('selected and pressed colours apply to a button or link that is not disabled, as in v4', () => {
    const hasState = (ui: React.ReactElement, style: Parameters<typeof classesOf>[0]) =>
      classesOf(style).every((name) => card(ui).classList.contains(name))
    const selected = cardSelected.primary
    const pressed = cardPressed.primary

    expect(hasState(<Card as="button" selected tone="primary" />, selected)).toBe(true)
    expect(hasState(<Card as="a" href="/" selected tone="primary" />, selected)).toBe(true)
    expect(hasState(<Card as="button" pressed tone="primary" />, pressed)).toBe(true)

    expect(hasState(<Card selected tone="primary" />, selected)).toBe(false)
    expect(hasState(<Card as="li" selected tone="primary" />, selected)).toBe(false)
    expect(hasState(<Card pressed tone="primary" />, pressed)).toBe(false)
    expect(hasState(<Card as="button" disabled selected tone="primary" />, selected)).toBe(false)
    // The state is still on the element, for CSS that reads it
    expect(card(<Card selected />).hasAttribute('data-selected')).toBe(true)
  })

  test('a component that says it is a link or a button by `data-as` gets the state, as in v4', () => {
    function Link(props: React.ComponentProps<'a'>) {
      return <a {...props} />
    }
    const hasState = (ui: React.ReactElement) =>
      classesOf(cardSelected.primary).every((name) => card(ui).classList.contains(name))
    expect(hasState(<Card as={Link} data-as="a" href="/" selected tone="primary" />)).toBe(true)
    expect(hasState(<Card as={Link} href="/" selected tone="primary" />)).toBe(false)
  })

  test('a border is a real border, so it takes room from the content and combines with a shadow', () => {
    const plain = Array.from(card(<Card />).classList)
    const bordered = Array.from(card(<Card border />).classList)
    expect(bordered).toEqual(expect.arrayContaining(classesOf(channels.border.styles.true)))
    expect(bordered.length).toBeGreaterThan(plain.length)

    const layered = Array.from(card(<Card border shadow={2} />).classList)
    expect(layered).toEqual(expect.arrayContaining(classesOf(channels.border.styles.true)))
    expect(layered).toEqual(expect.arrayContaining(classesOf(channels.shadow.styles['2'])))
  })

  test('each side has a border of its own', () => {
    const top = Array.from(card(<Card borderTop />).classList)
    expect(top).toEqual(expect.arrayContaining(classesOf(channels.borderTop.styles.true)))
    expect(top).not.toEqual(expect.arrayContaining(classesOf(channels.borderBottom.styles.true)))
  })

  test('may shrink below its content, as v4 cards do', () => {
    const classes = Array.from(card(<Card />).classList)
    expect(classes).toEqual(expect.arrayContaining(classesOf(baseStyles.minSize)))
  })

  test('a button card fills the width it has, and a link does not', () => {
    const button = Array.from(card(<Card as="button" />).classList)
    const link = Array.from(card(<Card as="a" href="/" />).classList)
    expect(button.filter((name) => !link.includes(name))).toHaveLength(1)
    expect(link.filter((name) => !button.includes(name))).toHaveLength(0)

    // A width of the caller replaces it
    const sized = Array.from(card(<Card as="button" width="auto" />).classList)
    const sizedLink = Array.from(card(<Card as="a" href="/" width="auto" />).classList)
    expect(sized.toSorted()).toEqual(sizedLink.toSorted())
  })

  test('takes the props of the element it renders as, and names itself', () => {
    const link = card(
      <Card as="a" href="/somewhere" padding={2} className="mine">
        text
      </Card>,
    )
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/somewhere')
    expect(link.classList.contains('mine')).toBe(true)
    expect(screen.getByRole('link')).toBe(link)
  })

  test('the root sets the default tone and the colour scheme', () => {
    const {container} = render(
      <KitRoot scheme="dark" data-testid="root">
        content
      </KitRoot>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root.getAttribute('data-scheme')).toBe('dark')
    expect(Array.from(root.classList)).toEqual(
      expect.arrayContaining([...classesOf(cardTone.default), ...classesOf(cardConstants.root)]),
    )
    expect(sx(cardTone.default).className).toBeTruthy()
  })
})
