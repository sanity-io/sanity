import {ClientError} from '@sanity/client'
import {act, render, screen} from '@testing-library/react'
import {beforeEach, expect, test, vi} from 'vitest'

import {StudioRootErrorHandler} from './StudioRootErrorHandler'

const {reportError, push, subscribe} = vi.hoisted(() => ({
  reportError: vi.fn(),
  push: vi.fn(),
  subscribe: vi.fn<(callback: (event: {error: Error}) => void) => () => void>(() => () => {}),
}))

vi.mock('@sanity/ui/toast', () => ({useToast: () => ({push})}))
vi.mock('use-hot-module-reload', () => ({useHotModuleReload: () => {}}))
vi.mock('../error/errorReporter', () => ({errorReporter: {reportError}}))
vi.mock('../util/globalScope', () => ({globalScope: {__sanityErrorChannel: {subscribe}}}))

beforeEach(() => vi.clearAllMocks())

test.each([
  [402, 'datasetReadOnlyError', false],
  [409, 'projectContentFrozenError', false],
  [403, 'datasetReadOnlyError', true],
])('handles global error %i %s', (statusCode, code, shouldReport) => {
  render(<StudioRootErrorHandler>Studio content</StudioRootErrorHandler>)
  const [[onError]] = subscribe.mock.calls
  const error = new ClientError({
    body: {error: code},
    headers: {},
    method: 'POST',
    statusCode,
    statusMessage: 'Write blocked',
    url: 'https://example.test/mutate',
  })

  act(() => onError({error}))

  expect(screen.getByText('Studio content')).toBeInTheDocument()
  expect(reportError).toHaveBeenCalledTimes(shouldReport ? 1 : 0)
  expect(push).toHaveBeenCalledTimes(shouldReport ? 1 : 0)
})
