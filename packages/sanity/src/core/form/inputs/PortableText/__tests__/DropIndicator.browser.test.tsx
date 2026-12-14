import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'
import {page} from 'vitest/browser'

import {TestWrapper} from '../../../../../../test/browser/TestWrapper'
import {DropIndicator} from '../Compositor'
import {editableWrapper} from '../Editor.css'

function Harness(props: {fullscreen: boolean}) {
  return (
    <TestWrapper schemaTypes={[]}>
      <div
        className={editableWrapper}
        data-fullscreen={props.fullscreen}
        data-testid="wrapper"
        style={{width: 600, height: 'auto'}}
      >
        <div data-pt-editor="">
          <div data-pt-block="text" data-testid="top-block" style={{height: 24}}>
            <DropIndicator />
          </div>
          <div data-pt-block="container" data-testid="container">
            <div data-pt-block="text" data-testid="nested-block" style={{width: 200, height: 24}}>
              <DropIndicator />
            </div>
          </div>
        </div>
      </div>
    </TestWrapper>
  )
}

function measure(blockTestId: string) {
  const block = page.getByTestId(blockTestId).element() as HTMLElement
  const indicator = block.querySelector<HTMLElement>('.pt-drop-indicator')!
  const style = getComputedStyle(indicator)
  return {
    block: block.getBoundingClientRect(),
    indicator: indicator.getBoundingClientRect(),
    left: Number.parseFloat(style.left),
    borders: [
      style.borderTopWidth,
      style.borderRightWidth,
      style.borderBottomWidth,
      style.borderLeftWidth,
    ],
    borderStyle: style.borderTopStyle,
    borderColor: style.borderTopColor,
  }
}

describe.each([{fullscreen: false}, {fullscreen: true}])(
  'the drop indicator (fullscreen: $fullscreen)',
  ({fullscreen}) => {
    test('spans its block inside the gutters, with a 1px border in the focus ring colour', async () => {
      void render(<Harness fullscreen={fullscreen} />)
      await expect.element(page.getByTestId('top-block')).toBeInTheDocument()

      const top = measure('top-block')
      expect(top.left).toBeGreaterThan(0)
      expect(top.indicator.width).toBeCloseTo(top.block.width - 2 * top.left, 0)
      expect(top.indicator.width).toBeLessThan(top.block.width)
      expect(top.borders).toEqual(['1px', '1px', '1px', '1px'])
      expect(top.borderStyle).toBe('solid')
      expect(top.indicator.height).toBe(2)
      expect(top.borderColor).not.toBe('rgba(0, 0, 0, 0)')
    })

    test('spans the whole width of a block nested in a container', async () => {
      void render(<Harness fullscreen={fullscreen} />)
      await expect.element(page.getByTestId('nested-block')).toBeInTheDocument()

      const nested = measure('nested-block')
      expect(nested.left).toBe(0)
      expect(nested.indicator.width).toBeCloseTo(nested.block.width, 0)
      expect(nested.indicator.width).toBeCloseTo(200, 0)
      expect(nested.borders).toEqual(['1px', '1px', '1px', '1px'])
      expect(nested.borderStyle).toBe('solid')
      expect(nested.indicator.height).toBe(2)
    })
  },
)
