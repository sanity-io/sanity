import {render, screen} from '@testing-library/react'
import {isValidElement, useEffect, useMemo} from 'react'
import {describe, expect, it} from 'vitest'

import {createRenderDefault} from '../createRenderDefault'

interface LabelProps {
  label: string
}

function ThrowsWhenCalled(_props: LabelProps): React.JSX.Element {
  throw new Error('the default component was called as a function')
}

const effectLog: string[] = []

function DefaultLabel(props: LabelProps) {
  useEffect(() => {
    effectLog.push(`mount ${props.label}`)
    return () => {
      effectLog.push(`unmount ${props.label}`)
    }
  }, [props.label])
  return <span data-testid="default-label">{props.label}</span>
}

const renderDefaultLabel = createRenderDefault(DefaultLabel)

/** Calls `renderDefault` the way a compiled custom component does: once, then reuses the result. */
function CachingCustomComponent(props: LabelProps & {tick: number}) {
  const {label, tick} = props
  const defaultElement = useMemo(() => renderDefaultLabel({label}), [label])
  return (
    <div data-tick={tick}>
      {defaultElement}
      <sup>[n]</sup>
    </div>
  )
}

describe('createRenderDefault', () => {
  it('returns an element of the default component without calling it', () => {
    const renderDefault = createRenderDefault(ThrowsWhenCalled)

    const element = renderDefault({label: 'Footnote'})

    expect(isValidElement(element)).toBe(true)
    expect(element.type).toBe(ThrowsWhenCalled)
    expect(element.props).toEqual({label: 'Footnote'})
  })

  it('keeps the default mounted while the caller reuses a cached element', () => {
    effectLog.length = 0
    const {rerender, unmount} = render(<CachingCustomComponent label="Footnote" tick={0} />)
    for (const tick of [1, 2, 3]) {
      rerender(<CachingCustomComponent label="Footnote" tick={tick} />)
    }

    expect(screen.getByTestId('default-label').textContent).toBe('Footnote')
    expect(effectLog).toEqual(['mount Footnote'])

    unmount()
    expect(effectLog).toEqual(['mount Footnote', 'unmount Footnote'])
  })
})
