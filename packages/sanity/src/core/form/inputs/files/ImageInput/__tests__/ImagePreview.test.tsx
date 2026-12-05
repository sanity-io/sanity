import {ThemeProvider} from '@sanity/ui'
import {buildTheme} from '@sanity/ui/theme'
import {act, render, screen} from '@testing-library/react'
import {type CSSProperties, type ReactNode, useLayoutEffect} from 'react'
import {describe, expect, test} from 'vitest'

import {type AssetAccessPolicy} from '../../types'
import {ImagePreview} from '../ImagePreview'

const theme = buildTheme()

function Wrapper({children}: {children: ReactNode}) {
  return (
    <ThemeProvider theme={theme}>
      <div style={{'--image-width': 100, '--image-height': 100} as CSSProperties}>{children}</div>
    </ThemeProvider>
  )
}

/**
 * Fires an image event from a layout effect: after React has committed the new `src`, but before
 * its passive effects run. A cached image can deliver `load` (or a broken one `error`) in that
 * window, which is the race the preview must survive. It is keyed on `src` so it fires once per
 * image.
 */
function FireBeforePassiveEffects({event}: {event: 'load' | 'error'}) {
  useLayoutEffect(() => {
    screen.getByTestId('hotspot-image-input').dispatchEvent(new Event(event))
  }, [event])
  return null
}

function Preview({
  src,
  accessPolicy,
  fireBeforePassiveEffects,
}: {
  src?: string
  accessPolicy?: AssetAccessPolicy
  fireBeforePassiveEffects?: 'load' | 'error'
}) {
  return (
    <>
      <ImagePreview src={src} alt="test image" accessPolicy={accessPolicy} />
      {fireBeforePassiveEffects && src && (
        <FireBeforePassiveEffects key={src} event={fireBeforePassiveEffects} />
      )}
    </>
  )
}

function fire(event: 'load' | 'error') {
  act(() => {
    screen.getByTestId('hotspot-image-input').dispatchEvent(new Event(event))
  })
}

describe('ImagePreview', () => {
  test('shows the loading overlay until the image loads', () => {
    render(<Preview src="https://example.com/image.jpg" />, {wrapper: Wrapper})
    expect(screen.getByTestId('loading-block')).toBeInTheDocument()

    fire('load')
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
  })

  test('shows the loading overlay again for a new src until that image loads', () => {
    const {rerender} = render(<Preview src="https://example.com/first.jpg" />, {wrapper: Wrapper})
    fire('load')
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()

    rerender(<Preview src="https://example.com/second.jpg" />)
    expect(screen.getByTestId('loading-block')).toBeInTheDocument()

    fire('load')
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
  })

  test('does not get stuck loading when a new src loads before passive effects run', () => {
    const {rerender} = render(<Preview src="https://example.com/first.jpg" />, {wrapper: Wrapper})
    fire('load')

    rerender(<Preview src="https://example.com/cached.jpg" fireBeforePassiveEffects="load" />)
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
  })

  test('does not get stuck loading when the first src loads before passive effects run', () => {
    render(<Preview src="https://example.com/cached.jpg" fireBeforePassiveEffects="load" />, {
      wrapper: Wrapper,
    })
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
  })

  test('shows the access warning when an image with an unknown access policy fails', () => {
    render(<Preview src="https://example.com/private.jpg" accessPolicy="unknown" />, {
      wrapper: Wrapper,
    })
    fire('error')

    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    expect(
      screen.getByText(/inputs\.image\.error\.possible-access-restriction/),
    ).toBeInTheDocument()
  })

  test('shows the access warning when a new src fails before passive effects run', () => {
    const {rerender} = render(
      <Preview src="https://example.com/first.jpg" accessPolicy="unknown" />,
      {wrapper: Wrapper},
    )
    fire('load')

    rerender(
      <Preview
        src="https://example.com/private.jpg"
        accessPolicy="unknown"
        fireBeforePassiveEffects="error"
      />,
    )
    expect(screen.queryByTestId('loading-block')).not.toBeInTheDocument()
    expect(
      screen.getByText(/inputs\.image\.error\.possible-access-restriction/),
    ).toBeInTheDocument()
  })

  test('keeps the loading overlay for a failed image when the access policy is public', () => {
    render(<Preview src="https://example.com/broken.jpg" />, {wrapper: Wrapper})
    fire('error')

    expect(screen.getByTestId('loading-block')).toBeInTheDocument()
  })
})
