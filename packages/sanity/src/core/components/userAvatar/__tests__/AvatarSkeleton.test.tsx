import {act, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {AvatarSkeleton} from '../UserAvatar'

afterEach(() => {
  vi.useRealTimers()
})

describe('AvatarSkeleton', () => {
  it('passes the caller className, data attributes, style and aria attributes to the element', () => {
    render(
      <AvatarSkeleton
        $size={2}
        aria-label="Loading author"
        className="consumer-class"
        data-consumer="yes"
        data-testid="consumer-skeleton"
        style={{marginTop: 3}}
      />,
    )

    const skeleton = screen.getByTestId('consumer-skeleton')
    expect(skeleton).toHaveClass('consumer-class')
    expect(skeleton).toHaveAttribute('data-consumer', 'yes')
    expect(skeleton).toHaveAttribute('aria-label', 'Loading author')
    expect(skeleton).toHaveStyle({marginTop: '3px'})
    expect(skeleton).toHaveAttribute('data-size', '2')
  })

  it('holds still unless `animated` is set, as the v4 skeleton did', () => {
    const {rerender} = render(<AvatarSkeleton $size={1} animated />)
    const pulsing = screen.getByTestId('avatar-skeleton').className

    rerender(<AvatarSkeleton $size={1} animated={false} />)
    const still = screen.getByTestId('avatar-skeleton').className
    expect(still).not.toBe(pulsing)

    // Not setting it is not animating
    rerender(<AvatarSkeleton $size={1} />)
    expect(screen.getByTestId('avatar-skeleton').className).toBe(still)
  })

  it('does not put `$size`, `animated` or `delay` on the DOM', () => {
    render(<AvatarSkeleton $size={1} animated delay={0} />)
    const skeleton = screen.getByTestId('avatar-skeleton')
    expect(skeleton).not.toHaveAttribute('animated')
    expect(skeleton).not.toHaveAttribute('delay')
    expect(skeleton).not.toHaveAttribute('$size')
  })

  it('stays hidden until its `delay` has passed', () => {
    vi.useFakeTimers()
    render(<AvatarSkeleton delay={300} />)
    expect(screen.getByTestId('avatar-skeleton')).toHaveStyle({visibility: 'hidden'})

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(screen.getByTestId('avatar-skeleton')).not.toHaveStyle({visibility: 'hidden'})
  })
})
