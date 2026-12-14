import {describe, expect, test} from 'vitest'

import {kitScales} from '../../theme/tokens'
import {
  boxDefs,
  flexAliasDefs,
  flexParentDefs,
  gapDefs,
  gridAliasDefs,
  gridParentDefs,
  inlineGapDefs,
} from '../defs'
import * as free from '../free.css'
import * as layout from '../layout.css'
import {resolveProps} from '../resolve'
import * as shape from '../shape.css'
import * as space from '../space.css'
import {spaceVars} from '../spaceTokens'

const flexDefs = {...boxDefs, ...flexParentDefs, ...flexAliasDefs, ...gapDefs}
const gridDefs = {...boxDefs, ...gridParentDefs, ...gridAliasDefs, ...gapDefs}

function classes(className: string): string[] {
  return className.split(' ').filter(Boolean)
}

describe('resolveProps', () => {
  test('a union prop becomes the class of its value', () => {
    const {className, style, rest} = resolveProps({overflow: 'hidden'}, boxDefs)

    expect(classes(className)).toEqual([layout.overflow[0].hidden])
    expect(style).toBeUndefined()
    expect(rest).toEqual({})
  })

  test('a space prop is one class and the CSS variable of its step, inline', () => {
    const {className, style, rest} = resolveProps({padding: 3}, boxDefs)

    expect(classes(className)).toEqual([space.padding[0]])
    expect(style).toEqual({'--kit-padding': spaceVars[3]})
    expect(rest).toEqual({})
  })

  test('negative steps are the negation of the variable, auto and inherit pass through', () => {
    const {style} = resolveProps(
      {margin: -2, marginTop: 'auto', gap: 'inherit'},
      {...boxDefs, ...gapDefs},
    )

    expect(style).toEqual({
      '--kit-margin': `calc(-1 * ${spaceVars[2]})`,
      '--kit-margin-top': 'auto',
      '--kit-gap': 'inherit',
    })
  })

  test('a step the scale does not have adds nothing', () => {
    const {className, style} = resolveProps(
      {padding: 10, marginX: -10, gap: 'wide'},
      {...boxDefs, ...gapDefs},
    )

    expect(className).toBe('')
    expect(style).toBeUndefined()
  })

  test('a responsive array puts each value on its breakpoint and skips null and undefined', () => {
    const {className, style} = resolveProps({padding: [1, null, 4, undefined, 2]}, boxDefs)

    expect(classes(className)).toEqual([space.padding[0], space.padding[2], space.padding[4]])
    expect(style).toEqual({
      '--kit-padding': spaceVars[1],
      '--kit-padding-bp2': spaceVars[4],
      '--kit-padding-bp4': spaceVars[2],
    })
  })

  test('every breakpoint of the theme has a class, and the values beyond them are ignored', () => {
    const breakpoints = kitScales.media.length + 1
    expect(breakpoints).toBe(7)
    expect(space.padding).toHaveLength(breakpoints)
    expect(layout.display).toHaveLength(breakpoints)
    expect(shape.radius).toHaveLength(breakpoints)
    expect(free.width).toHaveLength(breakpoints)

    const {className} = resolveProps({gap: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]}, gapDefs)

    expect(classes(className)).toEqual(space.gap.slice(0, breakpoints))
  })

  test('a free-valued prop writes a custom property per breakpoint and one class per breakpoint', () => {
    const {className, style} = resolveProps({flexBasis: ['0%', null, 120]}, boxDefs)

    expect(classes(className)).toEqual([free.flexBasis[0], free.flexBasis[2]])
    expect(style).toEqual({'--kit-flex-basis': '0%', '--kit-flex-basis-bp2': '120px'})
  })

  test('numbers are px for sizes and verbatim for flex', () => {
    const {style} = resolveProps({width: 200, minHeight: 0, flexGrow: 1, flex: 1}, boxDefs)

    expect(style).toEqual({
      '--kit-width': '200px',
      '--kit-min-height': '0px',
      '--kit-flex-grow': '1',
      '--kit-flex': '1',
    })
  })

  test('v4 height `fill` is 100% and `stretch` passes through', () => {
    expect(resolveProps({height: 'fill'}, boxDefs).style).toEqual({'--kit-height': '100%'})
    expect(resolveProps({height: 'stretch'}, boxDefs).style).toEqual({'--kit-height': 'stretch'})
  })

  test('a number of grid columns and rows is that many equal tracks, a string is verbatim', () => {
    expect(resolveProps({gridTemplateColumns: 3}, gridDefs).style).toEqual({
      '--kit-grid-template-columns': 'repeat(3, minmax(0, 1fr))',
    })
    expect(resolveProps({gridTemplateRows: '1fr auto'}, gridDefs).style).toEqual({
      '--kit-grid-template-rows': '1fr auto',
    })
  })

  test('v4 grid item values: a number is a span, `full` is every line', () => {
    expect(resolveProps({gridColumn: 2, gridRow: 'full'}, boxDefs).style).toEqual({
      '--kit-grid-column': 'span 2 / span 2',
      '--kit-grid-row': '1 / -1',
    })
  })

  test('a v4 alias resolves like the prop it stands for', () => {
    const v4 = resolveProps(
      {align: 'center', justify: ['flex-start', null, 'space-between']},
      flexDefs,
    )
    const v5 = resolveProps(
      {alignItems: 'center', justifyContent: ['flex-start', null, 'space-between']},
      flexDefs,
    )

    expect(v4.className).toBe(v5.className)
    expect(classes(v4.className)).toEqual([
      layout.alignItems[0].center,
      layout.justifyContent[0]['flex-start'],
      layout.justifyContent[2]['space-between'],
    ])
    expect(v4.rest).toEqual({})
  })

  test('v4 grid aliases map to the grid props, with the v4 track names', () => {
    const {className, style} = resolveProps(
      {columns: 4, rows: 2, autoRows: 'min', autoCols: 'fr', autoFlow: 'column', gapX: 2, gapY: 3},
      gridDefs,
    )

    expect(style).toEqual({
      '--kit-grid-template-columns': 'repeat(4, minmax(0, 1fr))',
      '--kit-grid-template-rows': 'repeat(2, minmax(0, 1fr))',
      '--kit-grid-auto-rows': 'min-content',
      '--kit-grid-auto-columns': 'minmax(0, 1fr)',
      '--kit-grid-auto-flow': 'column',
      '--kit-column-gap': spaceVars[2],
      '--kit-row-gap': spaceVars[3],
    })
    expect(classes(className)).toContain(space.columnGap[0])
    expect(classes(className)).toContain(space.rowGap[0])
  })

  test('`sizing`, borders, radius, shadow and the container scale are union props', () => {
    const {className} = resolveProps(
      {sizing: 'border', border: true, borderBottom: false, radius: 'full', shadow: 2},
      boxDefs,
    )

    expect(classes(className)).toEqual([
      layout.sizing[0].border,
      shape.border[0].true,
      shape.borderBottom[0].false,
      shape.radius[0].full,
      shape.shadow[0][2],
    ])
    expect(
      classes(resolveProps({container: 'auto'}, {container: layout.container}).className),
    ).toEqual([layout.container[0].auto])
  })

  test('inline gap has its own classes, half a space included', () => {
    const {className, style} = resolveProps({inlineGap: [0.5, 2]}, inlineGapDefs)

    expect(classes(className)).toEqual([
      ...classes(space.inlineGap[0]),
      ...classes(space.inlineGap[1]),
    ])
    expect(style).toEqual({
      '--kit-inline-gap': `calc(${spaceVars[1]} / 2)`,
      '--kit-inline-gap-bp1': spaceVars[2],
    })
  })

  test('className and style are merged, and the props it does not know are returned as rest', () => {
    const {className, style, rest} = resolveProps(
      {
        'className': 'mine',
        'style': {color: 'red'},
        'gap': 'inherit',
        'flexGrow': 1,
        'data-testid': 'x',
        'hidden': true,
        'onClick': undefined,
      },
      flexDefs,
    )

    expect(classes(className)).toEqual([space.gap[0], free.flexGrow[0], 'mine'])
    expect(style).toEqual({'--kit-gap': 'inherit', '--kit-flex-grow': '1', 'color': 'red'})
    expect(rest).toEqual({'data-testid': 'x', 'hidden': true, 'onClick': undefined})
  })

  test('undefined and null values add nothing', () => {
    const {className, style} = resolveProps(
      {padding: undefined, gap: null, flexBasis: null},
      flexDefs,
    )

    expect(className).toBe('')
    expect(style).toBeUndefined()
  })
})
