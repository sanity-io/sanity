import {readFileSync} from 'node:fs'
import {join} from 'node:path'

import {render, screen} from '@testing-library/react'
import {describe, expect, test} from 'vitest'

import {Badge, Skeleton, TextSkeleton} from '../../display'
import {Box, Card, Container, Flex, Grid, HStack, Inline, Stack, VStack} from '../../layout'
import * as layout from '../layout.css'

const DISPLAY_CLASSES = new Set(
  layout.display.flatMap((byValue) => Object.values(byValue).flatMap((c) => c.split(' '))),
)

function displayClassesOf(element: Element): string[] {
  return element.className.split(' ').filter((className) => DISPLAY_CLASSES.has(className))
}

describe('display', () => {
  test.each([
    ['Box', <Box key="x" data-testid="x" />, 'block'],
    ['Flex', <Flex key="x" data-testid="x" />, 'flex'],
    ['Grid', <Grid key="x" data-testid="x" />, 'grid'],
    ['Stack', <Stack key="x" data-testid="x" />, 'grid'],
    ['Inline', <Inline key="x" data-testid="x" />, 'block'],
    ['Container', <Container key="x" data-testid="x" />, 'block'],
    ['Card', <Card key="x" data-testid="x" />, 'block'],
    ['Card as a button', <Card as="button" key="x" data-testid="x" />, 'block'],
    ['VStack', <VStack key="x" data-testid="x" />, 'flex'],
    ['HStack', <HStack key="x" data-testid="x" />, 'inline-flex'],
    ['Badge', <Badge key="x" data-testid="x" />, 'inline-block'],
    ['Skeleton', <Skeleton key="x" data-testid="x" />, 'block'],
    ['TextSkeleton', <TextSkeleton key="x" data-testid="x" />, 'block'],
  ] as const)('%s gets one display class, the one the prop engine gives it', (_name, ui, value) => {
    render(ui)

    expect(displayClassesOf(screen.getByTestId('x'))).toEqual([layout.display[0][value]])
  })

  test('a display prop replaces the default instead of adding to it', () => {
    render(
      <>
        <Flex data-testid="flex" display="none" />
        <Box data-testid="box" display={['none', null, 'inline-block']} />
      </>,
    )

    expect(displayClassesOf(screen.getByTestId('flex'))).toEqual([layout.display[0].none])
    expect(displayClassesOf(screen.getByTestId('box'))).toEqual([
      layout.display[0].none,
      layout.display[2]['inline-block'],
    ])
  })
})

describe('the style files of the components with a display prop', () => {
  const FILES = [
    '../../layout/Box/Box.css.ts',
    '../../layout/Card/Card.css.ts',
    '../../layout/Container/Container.css.ts',
    '../../layout/Inline/Inline.css.ts',
    '../../layout/Stack/Stack.css.ts',
    '../../display/Badge/Badge.css.ts',
    '../../display/Skeleton/Skeleton.css.ts',
  ]

  test.each(FILES)('%s sets display on no element of its own', (file) => {
    const lines = readFileSync(join(import.meta.dirname, file), 'utf8').split('\n')
    expect(lines.length).toBeGreaterThan(3)
    const displays = lines.filter((line) => /\bdisplay\b\s*:/.test(line))

    // The wrappers an `Inline` puts around its children are not its own element
    const own = displays.filter(
      (line) => !(file.endsWith('Inline.css.ts') && line.includes("'& > div'")),
    )
    expect(own).toEqual([])
  })
})
