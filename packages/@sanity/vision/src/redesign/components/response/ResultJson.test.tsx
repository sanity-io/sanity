import {render} from '@testing-library/react'
import {type CSSProperties} from 'react'
import {afterAll, beforeAll, describe, expect, it} from 'vitest'

import {ResultJson} from './ResultJson'

function renderResult() {
  return render(
    <div style={{'--card-bg-color': 'rgb(1, 2, 3)'} as CSSProperties}>
      <ResultJson id="result" label="Result" value={1} />
    </div>,
  )
}

describe('ResultJson', () => {
  // jsdom has no text range geometry, which the editor reads to measure the lines it draws
  beforeAll(() => {
    Range.prototype.getClientRects = () => document.createElement('div').getClientRects()
    Range.prototype.getBoundingClientRect = () => new DOMRect()
  })
  afterAll(() => {
    // @ts-expect-error -- removes the stand-ins again, which jsdom does not define
    delete Range.prototype.getClientRects
    // @ts-expect-error -- see above
    delete Range.prototype.getBoundingClientRect
  })

  // The gutters stick to the left while long lines scroll sideways under them, so a transparent
  // background would let the text show through the line numbers
  it('paints its sticky gutters with the card background', () => {
    const {container, unmount} = renderResult()
    const gutters = container.querySelector<HTMLElement>('.cm-gutters')
    expect(gutters).not.toBeNull()
    const style = getComputedStyle(gutters!)
    expect(style.position).toBe('sticky')
    expect(style.backgroundColor).toBe('rgb(1, 2, 3)')
    unmount()
  })
})
