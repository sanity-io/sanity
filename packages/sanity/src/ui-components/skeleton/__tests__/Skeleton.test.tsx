import {act, render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'

import {Skeleton} from '../Skeleton'
import {TextSkeleton} from '../TextSkeleton'

describe('Skeleton', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('merges the class name of the caller with its own', () => {
    render(<Skeleton data-testid="skeleton" className="from-caller" radius={2} />)

    const skeleton = screen.getByTestId('skeleton')
    expect(skeleton).toHaveAttribute('data-ui', 'Skeleton')
    expect(skeleton).toHaveClass('from-caller')
    expect(skeleton.classList.length).toBeGreaterThan(1)
  })

  it('adds the sweep classes only when animated', () => {
    render(
      <>
        <Skeleton data-testid="still" />
        <Skeleton data-testid="animated" animated />
      </>,
    )

    expect(screen.getByTestId('animated').classList.length).toBeGreaterThan(
      screen.getByTestId('still').classList.length,
    )
  })

  it('stays hidden until its delay has passed', () => {
    render(<Skeleton data-testid="skeleton" delay={500} />)
    const hiddenClassCount = screen.getByTestId('skeleton').classList.length

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(screen.getByTestId('skeleton').classList.length).toBeLessThan(hiddenClassCount)
  })

  it('shows at once without a delay', () => {
    render(
      <>
        <Skeleton data-testid="immediate" />
        <Skeleton data-testid="delayed" delay={500} />
      </>,
    )

    expect(screen.getByTestId('immediate').classList.length).toBeLessThan(
      screen.getByTestId('delayed').classList.length,
    )
  })
})

describe('TextSkeleton', () => {
  it('sizes its height to the text size', () => {
    render(
      <>
        <TextSkeleton data-testid="small" size={0} />
        <TextSkeleton data-testid="default" />
        <TextSkeleton data-testid="explicit" size={2} />
      </>,
    )

    expect(screen.getByTestId('small').className).not.toBe(screen.getByTestId('default').className)
    expect(screen.getByTestId('default').className).toBe(screen.getByTestId('explicit').className)
    expect(screen.getByTestId('default')).toHaveAttribute('data-ui', 'TextSkeleton')
  })
})
