import {act, render, screen} from '@testing-library/react'
import {lazy} from 'react'
import {afterEach, expect, test, vi} from 'vitest'

import {WebMcpBoundary} from '../WebMcpBoundary'

afterEach(() => {
  vi.restoreAllMocks()
})

test('keeps the Studio on screen when a chunk does not load', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  const error = new TypeError('Failed to fetch dynamically imported module')
  const Broken = lazy(() => Promise.reject(error))

  // oxlint-disable-next-line testing-library/no-unnecessary-act -- the lazy chunk suspends; React only resumes it inside an awaited act
  await act(async () => {
    render(
      <>
        <p>Studio</p>
        <WebMcpBoundary>
          <Broken />
        </WebMcpBoundary>
      </>,
    )
  })

  expect(screen.getByText('Studio')).toBeInTheDocument()
  expect(consoleError).toHaveBeenCalledWith('WebMCP is off until the Studio is reloaded', error)
})
