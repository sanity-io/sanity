import {describe, expect, test} from 'vitest'
import {render} from 'vitest-browser-react'

import {Skeleton} from '../Skeleton'
import {TextSkeleton} from '../TextSkeleton'

describe('Skeleton', () => {
  test('paints the skeleton colors of its surface and sweeps a highlight across when animated', async () => {
    const screen = await render(
      <div style={{width: 200}}>
        <Skeleton data-testid="still" style={{height: 20}} />
        <Skeleton data-testid="animated" animated style={{height: 20}} radius={2} />
        <TextSkeleton data-testid="text" size={1} style={{width: 100}} />
      </div>,
    )

    const still = screen.getByTestId('still').element()
    const animated = screen.getByTestId('animated').element()
    const text = screen.getByTestId('text').element()

    const from = getComputedStyle(document.documentElement).getPropertyValue(
      '--card-skeleton-color-from',
    )
    expect(from).not.toBe('')
    expect(getComputedStyle(still).backgroundColor).toBe(getComputedStyle(animated).backgroundColor)
    expect(getComputedStyle(still, '::after').animationName).toBe('none')
    expect(getComputedStyle(animated, '::after').animationName).not.toBe('none')
    expect(getComputedStyle(animated).borderTopLeftRadius).toBe('3px')
    expect(getComputedStyle(text).height).toBe('9px')
  })
})
