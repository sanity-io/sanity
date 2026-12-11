import {render, screen} from '@testing-library/react'
import {
  // oxlint-disable-next-line no-restricted-imports -- a context that exists only in this test
  createContext,
  isValidElement,
  use,
  useEffect,
  useMemo,
} from 'react'
import {describe, expect, it} from 'vitest'

import {composeComponents, createRenderDefault} from '../composeComponents'

interface LabelProps {
  label: string
  renderDefault: (props: LabelProps) => React.JSX.Element
}

function DefaultLabel(props: LabelProps) {
  return <span data-testid="default">default:{props.label}</span>
}

function Outer(props: LabelProps) {
  return <span data-testid="outer">outer({props.renderDefault(props)})</span>
}

function Inner(props: LabelProps) {
  return <span data-testid="inner">inner({props.renderDefault({...props, label: 'y'})})</span>
}

describe('composeComponents', () => {
  it('renders the default component when there is no other component', () => {
    render(composeComponents(DefaultLabel, [undefined])({label: 'x'}))

    expect(screen.getByTestId('default')).toHaveTextContent('default:x')
  })

  it('hands each component a renderDefault that renders the one before it', () => {
    render(composeComponents(DefaultLabel, [Inner, undefined, Outer])({label: 'x'}))

    expect(screen.getByTestId('outer')).toHaveTextContent('outer(inner(default:y))')
  })

  it('hands the default component a renderDefault that renders nothing', () => {
    function RecursiveDefault(props: LabelProps) {
      return <span data-testid="recursive">[{props.renderDefault(props)}]</span>
    }
    render(composeComponents(RecursiveDefault, [Outer])({label: 'x'}))

    expect(screen.getByTestId('recursive')).toHaveTextContent('[]')
  })

  it('returns the same functions for the same composition', () => {
    const captured: LabelProps[] = []
    function Capture(props: LabelProps) {
      captured.push(props)
      return props.renderDefault(props)
    }

    expect(composeComponents(DefaultLabel, [Capture])).toBe(
      composeComponents(DefaultLabel, [undefined, Capture]),
    )
    expect(composeComponents(DefaultLabel, [])).toBe(createRenderDefault(DefaultLabel))
    expect(composeComponents(DefaultLabel, [Outer, Capture])).not.toBe(
      composeComponents(DefaultLabel, [Capture]),
    )

    const {rerender} = render(composeComponents(DefaultLabel, [Capture])({label: 'x'}))
    rerender(composeComponents(DefaultLabel, [Capture])({label: 'z'}))

    expect(captured).toHaveLength(2)
    expect(captured[0].renderDefault).toBe(captured[1].renderDefault)
    expect(captured[0].renderDefault).toBe(createRenderDefault(DefaultLabel))
  })

  it('hands out a renderDefault that returns an element without rendering the component', () => {
    function Throwing(): React.JSX.Element {
      throw new Error('rendered too early')
    }
    const renderDefault = createRenderDefault<LabelProps>(Throwing)

    const element = renderDefault({label: 'x'})

    expect(isValidElement(element)).toBe(true)
  })

  it('keeps the default component mounted under a compiled component that reuses its renderDefault element', () => {
    // This test file is compiled by the React Compiler: `CompiledCustom` reuses its cached
    // `renderDefault(props)` result on renders where `props` is unchanged. Effects of the default
    // component must neither pile up nor leak across those renders.
    const TickContext = createContext(0)
    const mountedEffects = new Set<object>()
    function DefaultWithEffect(props: LabelProps) {
      useEffect(() => {
        const effect = {}
        mountedEffects.add(effect)
        return () => {
          mountedEffects.delete(effect)
        }
      }, [])
      return <span data-testid="default">default:{props.label}</span>
    }
    function CompiledCustom(props: LabelProps) {
      const tick = use(TickContext)
      return (
        <span data-testid="custom" data-tick={tick}>
          {props.renderDefault(props)}
        </span>
      )
    }
    function Harness(props: {label: string; tick: number}) {
      const {label, tick} = props
      const element = useMemo(
        () => composeComponents(DefaultWithEffect, [CompiledCustom])({label}),
        [label],
      )
      return <TickContext value={tick}>{element}</TickContext>
    }

    const {rerender, unmount} = render(<Harness label="x" tick={0} />)
    for (const [label, tick] of [
      ['x', 1],
      ['x', 2],
      ['y', 3],
      ['y', 4],
      ['z', 4],
    ] as const) {
      rerender(<Harness label={label} tick={tick} />)

      expect(screen.getByTestId('custom')).toHaveAttribute('data-tick', String(tick))
      expect(screen.getByTestId('default')).toHaveTextContent(`default:${label}`)
      expect(mountedEffects.size).toBe(1)
    }

    unmount()
    expect(mountedEffects.size).toBe(0)
  })
})
