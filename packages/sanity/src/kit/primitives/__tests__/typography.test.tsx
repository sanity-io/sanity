import {render, screen} from '@testing-library/react'
import {refractor} from 'refractor/core'
import json from 'refractor/json'
import {beforeAll, describe, expect, test} from 'vitest'

import {
  Code,
  Eyebrow,
  Heading,
  Hotkeys,
  Icon,
  KBD,
  Label,
  Link,
  Skeleton,
  Spinner,
  Text,
  TextSkeleton,
  VisuallyHidden,
} from '../..'
import {textTone, textToneMuted} from '../tones.styles'
import {classesOf} from './testUtils'

function firstElement(ui: React.ReactElement): HTMLElement {
  const {container} = render(ui)
  const element = container.firstElementChild
  if (!(element instanceof HTMLElement)) throw new Error('Nothing rendered')
  return element
}

function firstSvg(ui: React.ReactElement): SVGElement {
  const {container} = render(ui)
  const element = container.firstElementChild
  if (!(element instanceof SVGElement)) throw new Error('No SVG rendered')
  return element
}

describe('Text, Heading, Label and Eyebrow', () => {
  test('are named after themselves and render a div, or an `as` element', () => {
    const {container} = render(
      <>
        <Text>text</Text>
        <Heading as="h2">heading</Heading>
        <Label>label</Label>
        <Eyebrow as="div">eyebrow</Eyebrow>
      </>,
    )
    const [text, heading, label, eyebrow] = Array.from(container.children)
    expect([text, heading, label, eyebrow].map((el) => el?.getAttribute('data-ui'))).toEqual([
      'Text',
      'Heading',
      'Label',
      'Eyebrow',
    ])
    expect(text?.tagName).toBe('DIV')
    expect(heading?.tagName).toBe('H2')
    expect(screen.getByRole('heading', {name: 'heading'})).toBe(heading)
  })

  test('size picks the font size, 2 by default, and an array adds a size per breakpoint', () => {
    expect(firstElement(<Text size={2} />).className).toBe(firstElement(<Text />).className)
    expect(firstElement(<Text size={1} />).className).not.toBe(firstElement(<Text />).className)
    const responsive = firstElement(<Text size={[1, 2]} />)
    expect(responsive.getAttribute('style')).toContain('var(--sanity-font-text-2-font-size)')
    expect(responsive.getAttribute('style')).toContain('var(--sanity-font-text-1-line-height)')
  })

  test('sizes past the last one of a font are clamped', () => {
    expect(firstElement(<Text size={9} />).className).toBe(
      firstElement(<Text size={4} />).className,
    )
    expect(firstElement(<Heading size={9} />).className).toBe(
      firstElement(<Heading size={5} />).className,
    )
  })

  test('trims the space around the text, unless `trim` is false or the text is inline', () => {
    const trimmed = firstElement(<Text />)
    const untrimmed = firstElement(<Text trim={false} />)
    expect(trimmed.classList.length).toBeGreaterThan(untrimmed.classList.length)
    expect(firstElement(<Text as="span" />).className).toBe(
      firstElement(<Text as="span" trim={false} />).className,
    )
  })

  test('weight, muted, accent, tone and align each change the styles', () => {
    const base = firstElement(<Text />).className
    for (const props of [
      {weight: 'bold'},
      {muted: true},
      {accent: true},
      {tone: 'critical'},
      {align: 'center'},
    ] as const) {
      expect(firstElement(<Text {...props} />).className).not.toBe(base)
    }
    expect(firstElement(<Text tone="default" />).className).toBe(base)
  })

  test('a toned text is the foreground of the tone, and muted the muted foreground of the tone', () => {
    const toned = Array.from(firstElement(<Text tone="critical" />).classList)
    expect(toned).toEqual(expect.arrayContaining(classesOf(textTone.critical)))
    expect(toned).not.toEqual(expect.arrayContaining(classesOf(textToneMuted.critical)))

    // The muted colour replaces the foreground, and the tone still sets what an icon below inherits
    const muted = Array.from(firstElement(<Text muted tone="critical" />).classList)
    expect(muted).toEqual(expect.arrayContaining(classesOf(textToneMuted.critical)))
    expect(muted).not.toEqual(expect.arrayContaining(classesOf(textTone.critical)))
    expect(muted).toHaveLength(toned.length)
    for (const tone of [
      'neutral',
      'positive',
      'suggest',
      'caution',
      'critical',
      'primary',
    ] as const) {
      expect(Array.from(firstElement(<Heading tone={tone} />).classList)).toEqual(
        expect.arrayContaining(classesOf(textTone[tone])),
      )
      expect(Array.from(firstElement(<Label muted tone={tone} />).classList)).toEqual(
        expect.arrayContaining(classesOf(textToneMuted[tone])),
      )
    }
  })

  test('truncates to one line with an ellipsis or to several lines', () => {
    const one = firstElement(<Text textOverflow="ellipsis">long text</Text>)
    expect(one.firstElementChild?.tagName).toBe('SPAN')
    expect(one.firstElementChild?.textContent).toBe('long text')
    const same = firstElement(<Text truncate={1}>long text</Text>)
    expect(same.firstElementChild?.className).toBe(one.firstElementChild?.className)
    const lines = firstElement(<Text truncate={3}>long text</Text>)
    expect(lines.firstElementChild?.getAttribute('style')).toContain('3')
    expect(firstElement(<Text>plain</Text>).firstElementChild).toBeNull()
  })

  test('forwards its ref, className and style, and applies the margin props', () => {
    let node: HTMLDivElement | null = null
    const text = firstElement(
      <Text
        ref={(element) => {
          node = element
        }}
        className="mine"
        style={{opacity: 0.5}}
        marginTop={3}
      >
        hi
      </Text>,
    )
    expect(node).toBe(text)
    expect(text.classList.contains('mine')).toBe(true)
    expect(text.style.opacity).toBe('0.5')
    expect(text.className).not.toBe(firstElement(<Text className="mine" />).className)
  })

  test('Code renders a pre with a code element, or an inline span', () => {
    const block = firstElement(<Code>const a = 1</Code>)
    expect(block.tagName).toBe('PRE')
    expect(block.getAttribute('data-ui')).toBe('Code')
    expect(block.querySelector('code')?.textContent).toBe('const a = 1')
    expect(firstElement(<Code inline>x</Code>).tagName).toBe('SPAN')
  })
})

describe('Code with a language', () => {
  beforeAll(() => {
    refractor.register(json)
  })

  test('highlights the code with the colours of the syntax tokens', async () => {
    const code = firstElement(<Code language="json">{'{"a": 1}'}</Code>)
    expect(code.textContent).toBe('{"a": 1}')
    const number = await screen.findByText('1')
    expect(number.tagName).toBe('SPAN')
    expect(number.className).not.toBe('')
    const property = await screen.findByText('"a"')
    expect(property.className).not.toBe(number.className)
  })

  test('shows the code as it is for a language that is not registered', async () => {
    const code = firstElement(<Code language="nope">plain</Code>)
    await screen.findByText('plain')
    expect(code.querySelectorAll('span')).toHaveLength(0)
  })
})

describe('the rest of the text primitives', () => {
  test('a toned Icon takes the foreground of the tone, and muted the muted foreground of the tone', () => {
    const svg = (props: object) => <svg {...props} />
    const toned = Array.from(firstSvg(<Icon icon={svg} tone="caution" />).classList)
    expect(toned).toEqual(expect.arrayContaining(classesOf(textTone.caution)))
    expect(toned).not.toEqual(expect.arrayContaining(classesOf(textToneMuted.caution)))
    expect(Array.from(firstSvg(<Icon icon={svg} muted tone="caution" />).classList)).toEqual(
      expect.arrayContaining(classesOf(textToneMuted.caution)),
    )
    expect(firstSvg(<Icon icon={svg} tone="default" />).getAttribute('class')).toBe(
      firstSvg(<Icon icon={svg} />).getAttribute('class'),
    )
  })

  test('Icon renders the icon component, hidden from assistive technology unless it has a label', () => {
    const svg = (props: React.SVGProps<SVGSVGElement>) => <svg {...props} />
    const icon = firstSvg(<Icon icon={svg} size={1} muted />)
    expect(icon.tagName).toBe('svg')
    expect(icon.getAttribute('data-ui')).toBe('Icon')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(firstSvg(<Icon icon={svg} aria-label="Search" />).hasAttribute('aria-hidden')).toBe(
      false,
    )
    expect(firstSvg(<Icon icon={<svg data-testid="own" />} />).getAttribute('data-testid')).toBe(
      'own',
    )
    expect(icon.getAttribute('class')).not.toBe(
      firstSvg(<Icon icon={svg} size={1} />).getAttribute('class'),
    )
  })

  test('Link opens in a new tab safely, and is underlined unless told otherwise', () => {
    const link = firstElement(
      <Link href="/a" openInNewTab>
        a
      </Link>,
    )
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noopener noreferrer')
    expect(firstElement(<Link underlined={false} />).className).not.toBe(
      firstElement(<Link />).className,
    )
  })

  test('KBD and Hotkeys render each key', () => {
    expect(firstElement(<KBD>K</KBD>).tagName).toBe('KBD')
    const hotkeys = firstElement(<Hotkeys keys={['Ctrl', 'K']} />)
    expect(hotkeys.getAttribute('data-ui')).toBe('Hotkeys')
    expect(Array.from(hotkeys.querySelectorAll('kbd')).map((key) => key.textContent)).toEqual([
      'Ctrl',
      'K',
    ])
  })

  test('Hotkeys has a kbd root, forwards its ref and renders nothing without keys', () => {
    let root: HTMLElement | null = null
    const {container, rerender} = render(
      <Hotkeys
        keys={['Ctrl', 'K']}
        ref={(element) => {
          root = element
        }}
      />,
    )
    expect(container.firstElementChild?.tagName).toBe('KBD')
    expect(root).toBe(container.firstElementChild)

    rerender(<Hotkeys keys={[]} />)
    expect(container).toBeEmptyDOMElement()
    rerender(<Hotkeys />)
    expect(container).toBeEmptyDOMElement()
  })

  test('VisuallyHidden keeps its text for assistive technology', () => {
    render(<VisuallyHidden>only for screen readers</VisuallyHidden>)
    expect(screen.getByText('only for screen readers')).toBeInTheDocument()
  })

  test('Skeleton and TextSkeleton are placeholders sized by their props', () => {
    expect(firstElement(<Skeleton animated />).className).not.toBe(
      firstElement(<Skeleton />).className,
    )
    expect(firstElement(<TextSkeleton size={1} />).getAttribute('data-ui')).toBe('TextSkeleton')
    expect(firstElement(<TextSkeleton size={1} />).getAttribute('style')).toContain(
      'var(--sanity-font-text-1-line-height)',
    )
  })

  test('Spinner is an indeterminate progress indicator', () => {
    render(<Spinner />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('data-ui', 'Spinner')
  })
})
