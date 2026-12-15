import {act, render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vitest'

import {Code, Eyebrow, Heading, Hotkeys, KBD, Label, Link, Text} from '..'

function ui(name: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-ui="${name}"]`)
  if (!element) throw new Error(`No element with data-ui="${name}"`)
  return element
}

describe('Text', () => {
  it('renders a span with the size 2 by default', () => {
    render(<Text>Hello</Text>)
    const text = ui('Text')
    expect(text.tagName).toBe('SPAN')
    expect(text).toHaveAttribute('data-size', '2')
    expect(text).toHaveTextContent('Hello')
  })

  it('renders the element in `as`', () => {
    render(
      <Text as="p" size={1}>
        Hello
      </Text>,
    )
    expect(ui('Text').tagName).toBe('P')
    expect(ui('Text')).toHaveAttribute('data-size', '1')
  })

  it('takes a size per breakpoint', () => {
    render(<Text size={[1, 2, 3]}>Hello</Text>)
    expect(ui('Text')).toHaveAttribute('data-size', '1,2,3')
  })

  it('maps muted, accent, tone, weight and trim to data attributes', () => {
    render(
      <Text accent muted tone="critical" trim weight="semibold">
        Hello
      </Text>,
    )
    const text = ui('Text')
    expect(text).toHaveAttribute('data-muted')
    expect(text).toHaveAttribute('data-accent')
    expect(text).toHaveAttribute('data-trim')
    expect(text).toHaveAttribute('data-tone', 'critical')
    expect(text).toHaveAttribute('data-weight', 'semibold')
  })

  it('does not set attributes for what it was not asked', () => {
    render(<Text>Hello</Text>)
    const text = ui('Text')
    for (const name of ['data-muted', 'data-accent', 'data-trim', 'data-tone', 'data-truncate']) {
      expect(text).not.toHaveAttribute(name)
    }
  })

  it('merges className and style', () => {
    render(
      <Text className="mine" style={{color: 'red'}}>
        Hello
      </Text>,
    )
    expect(ui('Text')).toHaveClass('mine')
    expect(ui('Text').style.color).toBe('red')
  })

  it('passes other props and the ref to the element', () => {
    let element: HTMLElement | null = null
    render(
      <Text
        aria-label="greeting"
        data-testid="text"
        ref={(node) => {
          element = node
        }}
      >
        Hello
      </Text>,
    )
    expect(screen.getByTestId('text')).toHaveAttribute('aria-label', 'greeting')
    expect(element).toBe(screen.getByTestId('text'))
  })

  describe('truncate', () => {
    it('clips the element itself when it is not trimmed', () => {
      render(<Text truncate={1}>Hello</Text>)
      expect(ui('Text')).toHaveAttribute('data-truncate', '1')
      expect(ui('Text').querySelector('span')).toBeNull()
    })

    it('clips in an inner span when it is trimmed, so the trim is not cut off', () => {
      render(
        <Text trim truncate={1}>
          Hello
        </Text>,
      )
      const inner = ui('Text').querySelector('span')
      expect(inner).toHaveTextContent('Hello')
      expect(inner?.className).not.toBe('')
    })

    it('sets the line count of a clamp as a custom property', () => {
      render(<Text truncate={3}>Hello</Text>)
      expect(ui('Text').style.getPropertyValue('--kit-line-clamp')).toBe('3')
      expect(ui('Text')).toHaveAttribute('data-truncate', '3')
    })

    it('does not set a line count for a single line', () => {
      render(<Text truncate={1}>Hello</Text>)
      expect(ui('Text').style.getPropertyValue('--kit-line-clamp')).toBe('')
    })

    it('accepts the v4 spelling textOverflow="ellipsis"', () => {
      render(<Text textOverflow="ellipsis">Hello</Text>)
      expect(ui('Text')).toHaveAttribute('data-truncate', '1')
      expect(ui('Text').querySelector('span')).toHaveTextContent('Hello')
    })
  })
})

describe('Heading', () => {
  it('renders an h2 of size 2 by default, whatever the size', () => {
    render(<Heading size={4}>Title</Heading>)
    expect(ui('Heading').tagName).toBe('H2')
    expect(ui('Heading')).toHaveAttribute('data-size', '4')
  })

  it('renders the element in `as`', () => {
    render(<Heading as="h1">Title</Heading>)
    expect(ui('Heading').tagName).toBe('H1')
  })

  it('accepts the sizes 0 to 5', () => {
    render(<Heading size={5}>Title</Heading>)
    expect(ui('Heading')).toHaveAttribute('data-size', '5')
  })
})

describe('Label', () => {
  it('is a trimmed div, like in v4', () => {
    render(<Label>Name</Label>)
    expect(ui('Label').tagName).toBe('DIV')
    expect(ui('Label')).toHaveAttribute('data-trim')
  })

  it('can be left untrimmed', () => {
    render(<Label trim={false}>Name</Label>)
    expect(ui('Label')).not.toHaveAttribute('data-trim')
  })
})

describe('Eyebrow', () => {
  it('renders a span of size 2, untrimmed unless asked', () => {
    render(<Eyebrow>Section</Eyebrow>)
    expect(ui('Eyebrow').tagName).toBe('SPAN')
    expect(ui('Eyebrow')).toHaveAttribute('data-size', '2')
    expect(ui('Eyebrow')).not.toHaveAttribute('data-trim')
  })

  it('maps tone and muted', () => {
    render(
      <Eyebrow muted tone="caution" as="div" trim>
        Section
      </Eyebrow>,
    )
    expect(ui('Eyebrow').tagName).toBe('DIV')
    expect(ui('Eyebrow')).toHaveAttribute('data-tone', 'caution')
    expect(ui('Eyebrow')).toHaveAttribute('data-muted')
  })
})

describe('Code', () => {
  it('renders a block of code in a pre', () => {
    render(<Code>const a = 1</Code>)
    expect(ui('Code').tagName).toBe('PRE')
    expect(ui('Code').querySelector('code')).toHaveTextContent('const a = 1')
  })

  it('renders inline code in a span', () => {
    render(<Code inline>a</Code>)
    expect(ui('Code').tagName).toBe('SPAN')
  })

  it('keeps the code as plain text when the language is unknown', async () => {
    await import('../Code/LazyRefractor')
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the highlighter is a lazy component; React only resumes it inside an awaited act
    await act(async () => {
      render(<Code language="no-such-language">const a = 1</Code>)
    })
    expect(ui('Code').querySelector('code')).toHaveTextContent('const a = 1')
    expect(ui('Code')).toHaveAttribute('data-language', 'no-such-language')
    expect(ui('Code').querySelector('code.refractor')).toBeNull()
  })

  it('highlights a registered language', async () => {
    const {registerLanguage} = await import('react-refractor')
    const {default: json} = await import('refractor/json')
    registerLanguage(json)
    await import('../Code/LazyRefractor')
    // oxlint-disable-next-line testing-library/no-unnecessary-act -- the highlighter is a lazy component; React only resumes it inside an awaited act
    await act(async () => {
      render(<Code language="json">{'{"a": 1}'}</Code>)
    })
    expect(ui('Code').querySelector('code.refractor')).not.toBeNull()
    expect(ui('Code').querySelector('.token.number')).toHaveTextContent('1')
  })
})

describe('Link', () => {
  it('renders an underlined link', () => {
    render(<Link href="/a">A</Link>)
    expect(ui('Link').tagName).toBe('A')
    expect(ui('Link')).toHaveAttribute('data-underlined')
  })

  it('can leave out the underline', () => {
    render(
      <Link href="/a" underlined={false}>
        A
      </Link>,
    )
    expect(ui('Link')).not.toHaveAttribute('data-underlined')
  })

  it('opens in a new tab safely', () => {
    render(
      <Link href="/a" openInNewTab>
        A
      </Link>,
    )
    expect(ui('Link')).toHaveAttribute('target', '_blank')
    expect(ui('Link')).toHaveAttribute('rel', 'noopener noreferrer')
  })
})

describe('KBD and Hotkeys', () => {
  it('renders the label of a key from children or from `text`', () => {
    const {rerender} = render(<KBD>Ctrl</KBD>)
    expect(ui('KBD').tagName).toBe('KBD')
    expect(ui('KBD')).toHaveTextContent('Ctrl')
    rerender(<KBD text="Shift" />)
    expect(ui('KBD')).toHaveTextContent('Shift')
  })

  it('renders one key per entry of `keys`', () => {
    render(<Hotkeys keys={['Ctrl', 'K']} />)
    const keys = document.querySelectorAll('[data-ui="KBD"]')
    expect([...keys].map((key) => key.textContent)).toEqual(['Ctrl', 'K'])
  })

  it('renders nothing without keys', () => {
    const {container} = render(<Hotkeys keys={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
