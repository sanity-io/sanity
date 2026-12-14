import {render, screen} from '@testing-library/react'
import {type ComponentProps, useState} from 'react'
import {describe, expect, test} from 'vitest'

import * as free from '../../props/free.css'
import * as layout from '../../props/layout.css'
import * as shape from '../../props/shape.css'
import * as space from '../../props/space.css'
import {spaceVars} from '../../props/spaceTokens'
import {KitProvider} from '../../theme/KitProvider'
import {
  interactiveTone,
  schemeVars,
  scheme as schemeClass,
  tone as toneClass,
} from '../../theme/tones.css'
import {useKitTheme} from '../../theme/useKitTheme'
import {Box} from '../Box/Box'
import {box} from '../Box/Box.css'
import {Card} from '../Card/Card'
import {button, card, checkered, focusRing, mutedSurface, surface} from '../Card/Card.css'
import {Container} from '../Container/Container'
import {container} from '../Container/Container.css'
import {Flex} from '../Flex/Flex'
import {Grid} from '../Grid/Grid'
import {HStack} from '../HStack/HStack'
import {Inline} from '../Inline/Inline'
import {inline} from '../Inline/Inline.css'
import {Stack} from '../Stack/Stack'
import {stack} from '../Stack/Stack.css'
import {VStack} from '../VStack/VStack'

function split(value: string): string[] {
  return value.split(' ').filter(Boolean)
}

function classesOf(testId: string): string[] {
  return split(screen.getByTestId(testId).className)
}

/** Panda hands out the classes of one `css()` call as a space separated string */
function expectClasses(actual: string[], ...expected: string[]) {
  expect(actual).toEqual(expect.arrayContaining(expected.flatMap(split)))
}

function expectNoClasses(actual: string[], ...unexpected: string[]) {
  for (const className of unexpected.flatMap(split)) expect(actual).not.toContain(className)
}

describe('Box', () => {
  test('renders a div with data-ui, the base classes and the block display', () => {
    render(<Box data-testid="box" padding={2} />)

    const element = screen.getByTestId('box')
    expect(element.tagName).toBe('DIV')
    expect(element.getAttribute('data-ui')).toBe('Box')
    expect(element.getAttribute('data-as')).toBeNull()
    expectClasses(classesOf('box'), box, layout.display[0].block, space.padding[0])
    expect(screen.getByTestId('box').style.getPropertyValue('--kit-padding')).toBe(spaceVars[2])
  })

  test('renders the element in `as` and names it in data-as', () => {
    render(<Box as="ul" data-testid="box" />)

    expect(screen.getByTestId('box').tagName).toBe('UL')
    expect(screen.getByTestId('box').getAttribute('data-as')).toBe('ul')
  })

  test('renders a component in `as` without data-as', () => {
    function Custom(props: {'data-testid'?: string; 'className'?: string}) {
      return <section {...props} />
    }
    render(<Box as={Custom} data-testid="box" />)

    const element = screen.getByTestId('box')
    expect(element.tagName).toBe('SECTION')
    expect(element.getAttribute('data-as')).toBeNull()
  })

  test('takes ref as a prop and passes other attributes through', () => {
    let element: HTMLDivElement | null = null
    render(
      <Box
        ref={(node) => {
          element = node
        }}
        data-testid="box"
        hidden
        aria-label="label"
      />,
    )

    expect(element).toBe(screen.getByTestId('box'))
    expect(screen.getByTestId('box').hidden).toBe(true)
    expect(screen.getByTestId('box').getAttribute('aria-label')).toBe('label')
  })

  test('merges className and style instead of replacing them', () => {
    render(<Box data-testid="box" className="mine" style={{color: 'red'}} flexBasis={120} />)

    expectClasses(classesOf('box'), box, 'mine', free.flexBasis[0])
    const element = screen.getByTestId('box')
    expect(element.style.color).toBe('red')
    expect(element.style.getPropertyValue('--kit-flex-basis')).toBe('120px')
  })

  test('accepts the v4 sizing, height and flex spellings', () => {
    render(<Box data-testid="box" sizing="border" height="fill" flex={1} display="flex" />)

    const element = screen.getByTestId('box')
    expectClasses(classesOf('box'), layout.sizing[0].border, free.height[0], free.flex[0])
    expectClasses(classesOf('box'), layout.display[0].flex)
    expect(element.style.getPropertyValue('--kit-height')).toBe('100%')
    expect(element.style.getPropertyValue('--kit-flex')).toBe('1')
  })

  test('takes a responsive display, padding and margin', () => {
    render(
      <Box
        data-testid="box"
        display={['none', null, 'block']}
        paddingX={[1, 2]}
        marginTop="auto"
      />,
    )

    expectClasses(
      classesOf('box'),
      layout.display[0].none,
      layout.display[2].block,
      space.paddingX[0],
      space.paddingX[1],
      space.marginTop[0],
    )
    const {style} = screen.getByTestId('box')
    expect(style.getPropertyValue('--kit-padding-x')).toBe(spaceVars[1])
    expect(style.getPropertyValue('--kit-padding-x-bp1')).toBe(spaceVars[2])
    expect(style.getPropertyValue('--kit-margin-top')).toBe('auto')
  })

  test('takes negative margins as the negation of the space variable', () => {
    render(<Box data-testid="box" margin={-3} marginLeft={[-1, 2]} />)

    const {style} = screen.getByTestId('box')
    expect(style.getPropertyValue('--kit-margin')).toBe(`calc(-1 * ${spaceVars[3]})`)
    expect(style.getPropertyValue('--kit-margin-left')).toBe(`calc(-1 * ${spaceVars[1]})`)
    expect(style.getPropertyValue('--kit-margin-left-bp1')).toBe(spaceVars[2])
  })
})

describe('Flex', () => {
  test('is a flex container named Flex', () => {
    render(<Flex data-testid="flex" gap={3} alignItems="center" flexDirection="column" />)

    const element = screen.getByTestId('flex')
    expect(element.getAttribute('data-ui')).toBe('Flex')
    expectClasses(
      classesOf('flex'),
      box,
      layout.display[0].flex,
      space.gap[0],
      layout.alignItems[0].center,
      layout.flexDirection[0].column,
    )
  })

  test('the v4 spellings render the same classes as the ui5 ones', () => {
    render(
      <>
        <Flex
          data-testid="v4"
          align="center"
          justify={['flex-start', null, 'space-between']}
          direction="column"
          wrap="wrap"
          gap={2}
        />
        <Flex
          data-testid="v5"
          alignItems="center"
          justifyContent={['flex-start', null, 'space-between']}
          flexDirection="column"
          flexWrap="wrap"
          gap={2}
        />
      </>,
    )

    expect(classesOf('v4').sort()).toEqual(classesOf('v5').sort())
    expectClasses(
      classesOf('v4'),
      layout.flexWrap[0].wrap,
      layout.justifyContent[2]['space-between'],
    )
  })

  test('takes the flex item props of the ui5 spelling', () => {
    render(<Flex data-testid="flex" flexGrow={1} flexShrink={0} flexBasis={0} />)

    const element = screen.getByTestId('flex')
    expect(element.style.getPropertyValue('--kit-flex-grow')).toBe('1')
    expect(element.style.getPropertyValue('--kit-flex-shrink')).toBe('0')
    expect(element.style.getPropertyValue('--kit-flex-basis')).toBe('0px')
  })

  test('can be inline-flex', () => {
    render(<Flex data-testid="flex" display="inline-flex" />)

    expectClasses(classesOf('flex'), layout.display[0]['inline-flex'])
    expectNoClasses(classesOf('flex'), layout.display[0].flex)
  })
})

describe('VStack and HStack', () => {
  test('VStack is a Flex in a column that names itself VStack', () => {
    render(<VStack data-testid="v" gap={4} />)

    expect(screen.getByTestId('v').getAttribute('data-ui')).toBe('VStack')
    expectClasses(classesOf('v'), layout.flexDirection[0].column, space.gap[0])
    expect(screen.getByTestId('v').style.getPropertyValue('--kit-gap')).toBe(spaceVars[4])
  })

  test('HStack is an inline, centred, wrapping Flex that names itself HStack', () => {
    render(<HStack data-testid="h" gap={1} />)

    expect(screen.getByTestId('h').getAttribute('data-ui')).toBe('HStack')
    expectClasses(
      classesOf('h'),
      layout.display[0]['inline-flex'],
      layout.alignItems[0].center,
      layout.flexWrap[0].wrap,
      space.gap[0],
    )
  })
})

describe('Grid', () => {
  test('is a grid container named Grid', () => {
    render(<Grid data-testid="grid" gridTemplateColumns="1fr 2fr" gap={2} columnGap={4} />)

    const element = screen.getByTestId('grid')
    expect(element.getAttribute('data-ui')).toBe('Grid')
    expectClasses(classesOf('grid'), layout.display[0].grid, space.gap[0], space.columnGap[0])
    expect(element.style.getPropertyValue('--kit-column-gap')).toBe(spaceVars[4])
    expect(element.style.getPropertyValue('--kit-grid-template-columns')).toBe('1fr 2fr')
  })

  test('takes the v4 columns, rows, auto tracks and gaps', () => {
    render(
      <Grid
        data-testid="grid"
        columns={[1, 3]}
        rows={2}
        autoRows="min"
        autoFlow="column"
        gapX={2}
        gapY={1}
      />,
    )

    const element = screen.getByTestId('grid')
    expect(element.style.getPropertyValue('--kit-grid-template-columns')).toBe(
      'repeat(1, minmax(0, 1fr))',
    )
    expect(element.style.getPropertyValue('--kit-grid-template-columns-bp1')).toBe(
      'repeat(3, minmax(0, 1fr))',
    )
    expect(element.style.getPropertyValue('--kit-grid-template-rows')).toBe(
      'repeat(2, minmax(0, 1fr))',
    )
    expect(element.style.getPropertyValue('--kit-grid-auto-rows')).toBe('min-content')
    expect(element.style.getPropertyValue('--kit-grid-auto-flow')).toBe('column')
    expectClasses(classesOf('grid'), space.columnGap[0], space.rowGap[0])
    expect(element.style.getPropertyValue('--kit-column-gap')).toBe(spaceVars[2])
    expect(element.style.getPropertyValue('--kit-row-gap')).toBe(spaceVars[1])
  })

  test('takes v4 grid item placement', () => {
    render(<Box data-testid="item" gridColumn={2} gridRow="full" gridColumnStart={1} />)

    const element = screen.getByTestId('item')
    expect(element.style.getPropertyValue('--kit-grid-column')).toBe('span 2 / span 2')
    expect(element.style.getPropertyValue('--kit-grid-row')).toBe('1 / -1')
    expect(element.style.getPropertyValue('--kit-grid-column-start')).toBe('1')
  })
})

describe('Stack', () => {
  test('is a single-column grid with a gap', () => {
    render(<Stack data-testid="stack" gap={[2, 4]} />)

    expect(screen.getByTestId('stack').getAttribute('data-ui')).toBe('Stack')
    expectClasses(
      classesOf('stack'),
      box,
      stack,
      layout.display[0].grid,
      space.gap[0],
      space.gap[1],
    )
    const {style} = screen.getByTestId('stack')
    expect(style.getPropertyValue('--kit-gap')).toBe(spaceVars[2])
    expect(style.getPropertyValue('--kit-gap-bp1')).toBe(spaceVars[4])
  })
})

describe('Inline', () => {
  test('wraps every truthy child in a div and spaces them with the inline gap', () => {
    render(
      <Inline data-testid="inline" gap={2}>
        <span>one</span>
        {false}
        <span>two</span>
        {null}
      </Inline>,
    )

    const element = screen.getByTestId('inline')
    expect(element.getAttribute('data-ui')).toBe('Inline')
    expectClasses(classesOf('inline'), box, inline, space.inlineGap[0])
    expect(element.style.getPropertyValue('--kit-inline-gap')).toBe(spaceVars[2])
    expect(Array.from(element.children).map((child) => child.tagName)).toEqual(['DIV', 'DIV'])
    expect(element.textContent).toBe('onetwo')
  })

  test('takes half a space', () => {
    render(<Inline data-testid="inline" gap={0.5} />)

    expectClasses(classesOf('inline'), space.inlineGap[0])
    expect(screen.getByTestId('inline').style.getPropertyValue('--kit-inline-gap')).toBe(
      `calc(${spaceVars[1]} / 2)`,
    )
  })
})

describe('Container', () => {
  test('is centred and 960px wide by default', () => {
    render(<Container data-testid="container" />)

    expect(screen.getByTestId('container').getAttribute('data-ui')).toBe('Container')
    expectClasses(classesOf('container'), container, layout.container[0][2], space.marginX[0])
    expect(screen.getByTestId('container').style.getPropertyValue('--kit-margin-x')).toBe('auto')
  })

  test('takes the ui5 `size` and the v4 numeric `width`, responsive too', () => {
    render(
      <>
        <Container data-testid="size" size={[0, null, 3]} />
        <Container data-testid="width" width={1} />
        <Container data-testid="auto" width="auto" />
      </>,
    )

    expectClasses(classesOf('size'), layout.container[0][0], layout.container[2][3])
    expectClasses(classesOf('width'), layout.container[0][1])
    expectClasses(classesOf('auto'), layout.container[0].auto)
    expect(screen.getByTestId('width').style.getPropertyValue('--kit-width')).toBe('')
  })

  test('a string width is a CSS width', () => {
    render(<Container data-testid="container" width="50%" />)

    expect(screen.getByTestId('container').style.getPropertyValue('--kit-width')).toBe('50%')
    expectClasses(classesOf('container'), layout.container[0][2])
  })
})

describe('Card', () => {
  test('renders the data attributes of a v4 Card', () => {
    render(<Card data-testid="card" padding={3} radius={2} shadow={1} border />)

    const element = screen.getByTestId('card')
    expect(element.getAttribute('data-ui')).toBe('Card')
    expect(element.getAttribute('data-tone')).toBe('default')
    // An inherited scheme renders no `data-scheme` (see Card.tsx)
    expect(element.hasAttribute('data-scheme')).toBe(false)
    expect(element.getAttribute('data-as')).toBeNull()
    expect(element.hasAttribute('data-checkered')).toBe(false)
    expectClasses(
      classesOf('card'),
      box,
      card,
      surface,
      toneClass.default,
      schemeClass.light,
      space.padding[0],
      shape.radius[0][2],
      shape.shadow[0][1],
      shape.border[0].true,
    )
    expectNoClasses(classesOf('card'), button)
  })

  test('keeps its DOM node and the state below it when the tone flips between inherited and explicit', () => {
    function Child() {
      const [state] = useState(() => Math.random())
      return <span data-testid="child" data-state={state} />
    }
    function Tree({tone}: {tone: ComponentProps<typeof Card>['tone']}) {
      return (
        <KitProvider scheme="light">
          <Card data-testid="card" tone={tone}>
            <Child />
          </Card>
        </KitProvider>
      )
    }

    const {rerender} = render(<Tree tone="inherit" />)
    const node = screen.getByTestId('card')
    const child = screen.getByTestId('child')
    const state = child.getAttribute('data-state')

    for (const tone of [
      'primary',
      'inherit',
      'caution',
      'default',
      'critical',
      'inherit',
    ] as const) {
      rerender(<Tree tone={tone} />)
      expect(screen.getByTestId('card')).toBe(node)
      expect(screen.getByTestId('child')).toBe(child)
      expect(child.getAttribute('data-state')).toBe(state)
    }
  })

  test('keeps its DOM node when the scheme flips', () => {
    const {rerender} = render(
      <KitProvider scheme="light">
        <Card data-testid="card" tone="inherit" />
      </KitProvider>,
    )
    const node = screen.getByTestId('card')

    rerender(
      <KitProvider scheme="light">
        <Card data-testid="card" tone="inherit" scheme="dark" />
      </KitProvider>,
    )
    expect(screen.getByTestId('card')).toBe(node)
    expect(node.getAttribute('data-scheme')).toBe('dark')
  })

  test('a radius of 0 is the default', () => {
    render(<Card data-testid="card" />)

    expectClasses(classesOf('card'), shape.radius[0][0])
  })

  test.each([
    'default',
    'transparent',
    'neutral',
    'primary',
    'suggest',
    'positive',
    'caution',
    'critical',
  ] as const)('tone %s sets its variables and data-tone', (tone) => {
    render(<Card data-testid="card" tone={tone} />)

    expect(screen.getByTestId('card').getAttribute('data-tone')).toBe(tone)
    expectClasses(classesOf('card'), toneClass[tone])
  })

  test('muted paints the muted background', () => {
    render(<Card data-testid="card" muted />)

    expectClasses(classesOf('card'), mutedSurface)
    expectNoClasses(classesOf('card'), surface)
  })

  test('__unstable_checkered renders data-checkered and the checkerboard', () => {
    render(<Card data-testid="card" __unstable_checkered />)

    expect(screen.getByTestId('card').getAttribute('data-checkered')).toBe('')
    expectClasses(classesOf('card'), checkered)
  })

  test('a nested scheme sets data-scheme, color-scheme and the scheme variables again', () => {
    render(
      <KitProvider scheme="light">
        <Card data-testid="outer" tone="primary">
          <Card data-testid="flipped" scheme="dark" />
          <Card data-testid="same" scheme="light" />
        </Card>
      </KitProvider>,
    )

    expect(screen.getByTestId('outer').hasAttribute('data-scheme')).toBe(false)
    expectNoClasses(classesOf('outer'), schemeVars)
    expect(screen.getByTestId('flipped').getAttribute('data-scheme')).toBe('dark')
    expectClasses(classesOf('flipped'), schemeClass.dark, schemeVars, toneClass.default)
    expectNoClasses(classesOf('flipped'), schemeClass.light)
    expectNoClasses(classesOf('same'), schemeVars)
  })

  test('its children see its scheme and tone, and `inherit` keeps the tone above', () => {
    function Probe() {
      const theme = useKitTheme()
      return <output data-testid="probe">{`${theme.scheme}:${theme.tone}`}</output>
    }
    render(
      <KitProvider scheme="light">
        <Card tone="caution" scheme="dark">
          <Card data-testid="inherit" tone="inherit">
            <Probe />
          </Card>
        </Card>
      </KitProvider>,
    )

    expect(screen.getByTestId('inherit').getAttribute('data-tone')).toBe('caution')
    // The scheme is inherited from the flipped Card above, so this one renders no `data-scheme`
    expect(screen.getByTestId('inherit').hasAttribute('data-scheme')).toBe(false)
    expect(screen.getByTestId('probe').textContent).toBe('dark:caution')
  })

  test('a button Card has data-as and the interactive state colours of its tone', () => {
    render(
      <Card
        as="button"
        data-testid="card"
        tone="primary"
        pressed
        selected
        disabled
        __unstable_focusRing
      />,
    )

    const element = screen.getByTestId('card')
    expect(element.tagName).toBe('BUTTON')
    expect(element.getAttribute('data-as')).toBe('button')
    expect(element.getAttribute('data-pressed')).toBe('')
    expect(element.getAttribute('data-selected')).toBe('')
    expect((element as HTMLButtonElement).disabled).toBe(true)
    expectClasses(classesOf('card'), button, interactiveTone.primary, focusRing)
  })

  test('an anchor Card is interactive, a div Card is not', () => {
    render(
      <>
        <Card as="a" href="#x" data-testid="anchor" />
        <Card data-testid="div" selected />
      </>,
    )

    expect(screen.getByTestId('anchor').getAttribute('data-as')).toBe('a')
    expectClasses(classesOf('anchor'), button, interactiveTone.default)
    expectNoClasses(classesOf('div'), button)
    expect(screen.getByTestId('div').getAttribute('data-selected')).toBe('')
  })

  test.each(['a', 'button'] as const)(
    'a component in `as` with data-as="%s" gets the states and the focus ring of that element',
    (dataAs) => {
      function LinkComponent(props: ComponentProps<'a'>) {
        return <a {...props} />
      }
      render(
        <>
          <Card
            as={LinkComponent}
            data-as={dataAs}
            data-testid="component"
            selected
            __unstable_focusRing
          />
          <Card as={dataAs} data-testid="native" selected __unstable_focusRing />
        </>,
      )

      expect(screen.getByTestId('component').getAttribute('data-as')).toBe(dataAs)
      expect(classesOf('component').toSorted()).toEqual(classesOf('native').toSorted())
      expectClasses(classesOf('component'), button, interactiveTone.default, focusRing)
    },
  )

  test('a Card of the scheme and tone of the Card above declares neither again', () => {
    render(
      <KitProvider scheme="dark">
        <Card data-testid="outer" tone="primary">
          <Card data-testid="same" tone="inherit" />
          <Card data-testid="other" tone="critical" />
        </Card>
      </KitProvider>,
    )

    expectClasses(classesOf('outer'), toneClass.primary)
    expectNoClasses(classesOf('same'), toneClass.primary, schemeClass.dark, schemeVars)
    expect(screen.getByTestId('same').getAttribute('data-tone')).toBe('primary')
    expectClasses(classesOf('other'), toneClass.critical, schemeClass.dark)
  })

  test('a Card inside an interactive Card sets its tone again, whatever the tone', () => {
    render(
      <KitProvider scheme="light">
        <Card as="button" data-testid="outer" selected>
          <Card data-testid="inner">
            <Card data-testid="innermost" />
          </Card>
        </Card>
      </KitProvider>,
    )

    expectClasses(classesOf('inner'), toneClass.default, schemeClass.light)
    // The inner Card is not interactive: what is below it inherits its variables again
    expectNoClasses(classesOf('innermost'), toneClass.default, schemeClass.light)
  })

  test('takes ref as a prop and merges className and style', () => {
    let element: HTMLDivElement | null = null
    render(
      <Card
        ref={(node) => {
          element = node
        }}
        data-testid="card"
        className="mine"
        style={{opacity: 0.5}}
        height="fill"
      />,
    )

    expect(element).toBe(screen.getByTestId('card'))
    expectClasses(classesOf('card'), 'mine', card, free.height[0])
    expect(screen.getByTestId('card').style.opacity).toBe('0.5')
    expect(screen.getByTestId('card').style.getPropertyValue('--kit-height')).toBe('100%')
  })
})
