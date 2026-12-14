import {media} from '@repo/eval-sanity-theme/stylex/tokens.stylex.ts'
import * as stylex from '@stylexjs/stylex'
import {render} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {Box, Container, Flex, Grid, HStack, Inline, Stack, VStack} from '../..'
import {themeValues} from '../../hooks/theme.values'
import {sx} from '../../sx'
import {baseStyles, layoutStyles, splitLayoutProps} from '../layout'
import {classesOf, inlineValues} from './testUtils'

const x = stylex.create({
  noPadding: {padding: 0},
})

const space = (index: number) => `var(--sanity-space-${index})`

function firstElement(ui: React.ReactElement): HTMLElement {
  const {container} = render(ui)
  const element = container.firstElementChild
  if (!(element instanceof HTMLElement)) throw new Error('Nothing rendered')
  return element
}

describe('responsive layout props', () => {
  test('a value the theme has a token for is a class, with no inline style', () => {
    const result = sx(layoutStyles({padding: 3}))
    expect(result.className?.split(' ')).toHaveLength(1)
    expect(result.style).toBeUndefined()
  })

  test('an array carries one value per breakpoint, in the theme order', () => {
    expect(inlineValues(layoutStyles({paddingTop: [1, 2, 3, 4, 5, 6, 7]}))).toEqual(
      [1, 2, 3, 4, 5, 6, 7].map(space),
    )
  })

  test('a breakpoint without a value takes the one before it', () => {
    expect(inlineValues(layoutStyles({paddingTop: [1, null, 3]}))).toEqual(
      [1, 1, 3, 3, 3, 3, 3].map(space),
    )
  })

  test('trailing empty breakpoints are left out, so a one-value array is the plain value', () => {
    expect(classesOf(layoutStyles({padding: [2, undefined, null]}))).toEqual(
      classesOf(layoutStyles({padding: 2})),
    )
    expect(sx(layoutStyles({padding: [2]})).style).toBeUndefined()
  })

  test('the breakpoints are the theme media queries', () => {
    const queries = [
      media.media0,
      media.media1,
      media.media2,
      media.media3,
      media.media4,
      media.media5,
    ]
    expect(queries).toEqual(themeValues.media.map((width) => `@media (min-width: ${width}px)`))
  })

  test('a negative margin is the negated space', () => {
    expect(sx(layoutStyles({marginTop: -2})).style).toBeUndefined()
    expect(inlineValues(layoutStyles({marginTop: [-1, -2]}))[1]).toBe(`calc(${space(2)} * -1)`)
  })

  test('a value outside the tables is passed on as it is', () => {
    expect(inlineValues(layoutStyles({width: '45%'}))).toEqual(Array(7).fill('45%'))
  })

  test('borders and shadows reset the layers they do not set', () => {
    const plain = classesOf(layoutStyles({padding: 1}))
    const bordered = classesOf(layoutStyles({padding: 1, borderTop: true, shadow: 2}))
    expect(bordered.length).toBeGreaterThan(plain.length + 2)
    expect(classesOf(layoutStyles({border: true}))).not.toEqual(
      classesOf(layoutStyles({border: false})),
    )
  })

  test('splits the layout props from the DOM props', () => {
    const {layout, rest} = splitLayoutProps({'padding': 2, 'aria-label': 'x', 'gap': 3, 'id': 'a'})
    expect(layout).toEqual({padding: 2, gap: 3})
    expect(rest).toEqual({'aria-label': 'x', 'id': 'a'})
  })
})

describe('Box', () => {
  test('renders a div named Box, forwards its ref, and merges className and style', () => {
    let node: HTMLDivElement | null = null
    const box = firstElement(
      <Box
        ref={(element) => {
          node = element
        }}
        className="mine"
        style={{opacity: 0.5}}
        padding={2}
      >
        content
      </Box>,
    )
    expect(box.tagName).toBe('DIV')
    expect(box.getAttribute('data-ui')).toBe('Box')
    expect(node).toBe(box)
    expect(box.classList.contains('mine')).toBe(true)
    expect(box.style.opacity).toBe('0.5')
    expect(box.textContent).toBe('content')
  })

  test('renders the element of `as`', () => {
    expect(firstElement(<Box as="ul" />).tagName).toBe('UL')
  })

  test('lets the caller name the component with data-ui', () => {
    expect(firstElement(<Box data-ui="Mine" />).getAttribute('data-ui')).toBe('Mine')
  })

  test('applies xstyle after the component styles', () => {
    const classes = Array.from(firstElement(<Box padding={3} xstyle={x.noPadding} />).classList)
    expect(classes).toEqual(expect.arrayContaining(classesOf(x.noPadding)))
    expect(classes).not.toContain(classesOf(layoutStyles({padding: 3}))[0])
  })

  test('an array prop sets inline custom properties and keeps the caller style', () => {
    const box = firstElement(<Box padding={[1, 2]} style={{color: 'red'}} />)
    expect(box.style.color).toBe('red')
    expect(box.getAttribute('style')).toContain('var(--sanity-space-2)')
  })
})

describe('Flex, Stack, Grid, Inline, VStack, HStack and Container', () => {
  test('Box, Flex, Grid, Stack, VStack and HStack may shrink below their content, as in v4 and ui5', () => {
    const minSize = classesOf(baseStyles.minSize)
    expect(minSize).toHaveLength(2)
    expect(Array.from(firstElement(<Box />).classList)).toEqual(expect.arrayContaining(minSize))
    expect(Array.from(firstElement(<Flex />).classList)).toEqual(expect.arrayContaining(minSize))
    expect(Array.from(firstElement(<Grid />).classList)).toEqual(expect.arrayContaining(minSize))
    expect(Array.from(firstElement(<VStack />).classList)).toEqual(expect.arrayContaining(minSize))
    expect(Array.from(firstElement(<HStack />).classList)).toEqual(expect.arrayContaining(minSize))
    expect(Array.from(firstElement(<Stack />).classList)).toEqual(expect.arrayContaining(minSize))
  })

  test('Flex takes the v4 and the ui5 names of the container props, and ui5 wins', () => {
    const v4 = firstElement(
      <Flex align="center" justify="space-between" direction="column" wrap="wrap" />,
    )
    const ui5 = firstElement(
      <Flex
        alignItems="center"
        justifyContent="space-between"
        flexDirection="column"
        flexWrap="wrap"
      />,
    )
    expect(v4.className).toBe(ui5.className)
    const both = firstElement(<Flex align="flex-start" alignItems="center" />)
    const only = firstElement(<Flex alignItems="center" />)
    expect(both.className).toBe(only.className)
  })

  test('VStack is a Flex column and HStack a wrapping, centred inline row', () => {
    const flexColumn = firstElement(<Flex flexDirection="column" gap={2} />)
    const vstack = firstElement(<VStack gap={2} />)
    expect(vstack.getAttribute('data-ui')).toBe('VStack')
    expect(vstack.className).toBe(flexColumn.className)
    const hstack = firstElement(<HStack />)
    expect(hstack.getAttribute('data-ui')).toBe('HStack')
    expect(hstack.className).not.toBe(vstack.className)
  })

  test('Stack, Inline and Grid are named after themselves and take a gap', () => {
    const {container} = render(
      <>
        <Stack gap={3} />
        <Inline gap={[1, 2]} />
        <Grid gap={2} gridTemplateColumns={3} />
      </>,
    )
    const [stack, inline, grid] = Array.from(container.children)
    expect(stack?.getAttribute('data-ui')).toBe('Stack')
    expect(inline?.getAttribute('data-ui')).toBe('Inline')
    expect(grid?.getAttribute('data-ui')).toBe('Grid')
    expect(stack?.getAttribute('style')).toBeNull()
    expect(inline?.getAttribute('style')).toContain('var(--sanity-space-2)')
  })

  test('Grid takes a column count as a static style and a template as an inline value', () => {
    expect(firstElement(<Grid gridTemplateColumns={3} />).getAttribute('style')).toBeNull()
    expect(
      firstElement(<Grid gridTemplateColumns="max-content 1fr" />).getAttribute('style'),
    ).toContain('max-content 1fr')
  })

  test('Grid takes the v4 names of the track props', () => {
    const v4 = firstElement(<Grid autoRows="min" autoFlow="column" />)
    const ui5 = firstElement(<Grid gridAutoRows="min" gridAutoFlow="column" />)
    expect(v4.className).toBe(ui5.className)
  })

  test('Container is as wide as its width index, 2 by default, and centred', () => {
    const classNames = (width?: number | 'auto') =>
      firstElement(<Container width={width} />).className
    expect(classNames(undefined)).toBe(classNames(2))
    expect(classNames(1)).not.toBe(classNames(2))
    expect(classNames('auto')).not.toBe(classNames(2))
    expect(firstElement(<Container size={1} />).className).toBe(classNames(1))
    expect(firstElement(<Container width={[0, 1]} />).getAttribute('style')).toContain(
      'var(--sanity-container-1)',
    )
  })
})
