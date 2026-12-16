import {firstValueFrom, map, of} from 'rxjs'
import {describe, expect, it} from 'vitest'

import {type ErrorWithId} from './types'
import {serializeError} from './useCopyErrorDetails'

describe('serializeError', () => {
  it('includes error properties if an instance of `Error` is provided', async () => {
    const error = await reassembleError({
      error: new Error('Test', {
        cause: 'Unit test',
      }),
    })

    expect((error.error as any).message).toBe('Test')
    expect((error.error as any).cause).toBe('Unit test')
  })

  it('includes record-like errors', async () => {
    const error = await reassembleError({
      error: {
        someProperty: 'someValue',
      },
    })

    expect((error.error as any).someProperty).toBe('someValue')
  })

  const nonRecordCases = [123, 'someString', ['some', 'array'], Symbol('Some error')]

  it.each(nonRecordCases)('does not include non-record errors', async (errorCase) => {
    const {error} = await reassembleError({
      error: errorCase,
    })
    expect(error).toBeUndefined()
  })

  it('lists the message first and splits the stack into lines', async () => {
    const error = Object.assign(new Error('Test'), {statusCode: 503})
    error.stack = 'Error: Test\n    at render (studio.js:12:3)\n    at mount (main.js:4:1)'

    const {error: serialized} = await reassembleError({error})

    expect(Object.keys(serialized as object)).toEqual(['message', 'stack', 'statusCode'])
    expect((serialized as any).stack).toEqual([
      'Error: Test',
      'at render (studio.js:12:3)',
      'at mount (main.js:4:1)',
    ])
  })

  it('includes event id if one is provided', async () => {
    const {eventId} = await reassembleError({
      error: new Error(),
      eventId: '123',
    })

    expect(eventId).toBe('123')
  })

  describe('DOMException errors (aborted or timed-out requests)', () => {
    // `@sanity/client` rejects aborted requests with `new DOMException(reason, 'AbortError')`
    // and `get-it` rejects timed-out requests with
    // `new DOMException('The operation was aborted due to timeout', 'TimeoutError')`.
    // When one of these reaches `StudioErrorBoundary`, "Copy error details" is the only way a
    // user can share what went wrong (the production fallback screen hides the message), so
    // the copied payload must carry the error's name and message.
    //
    // A `DOMException` keeps `name`, `message` and `code` as accessors on its prototype, so
    // `Object.getOwnPropertyNames()` does not list them. In Chromium a constructed
    // `DOMException` has no own properties at all — which is what the helper below mirrors —
    // and the current serializer therefore produces `{"error": {}}`.
    it.each([
      ['AbortError', 'The operation was aborted.'],
      ['TimeoutError', 'The operation was aborted due to timeout'],
    ])('includes name and message for a %s', async (name, message) => {
      const {error} = await reassembleError({
        error: createBrowserLikeDOMException(message, name),
      })

      expect(error).toMatchObject({name, message})
    })
  })

  it('should not include Authorization header in error details when using fetch', async () => {
    // Create a mock fetch error that includes Authorization header in the request
    const mockFetchError = new Error('Request failed')
    // Simulate what happens when fetch fails - the error object might contain request details
    Object.assign(mockFetchError, {
      request: {
        url: 'https://api.sanity.io/v1/data/query',
        headers: {
          'Authorization': 'Bearer secret-token',
          'Content-Type': 'application/json',
          'x-sanity-app': 'studio@3.0.0',
        },
      },
      response: {
        status: 401,
        statusText: 'Unauthorized',
      },
    })

    const serializedError = await reassembleError({
      error: mockFetchError,
      eventId: 'test-auth-leak',
    })

    // Check if Authorization header is leaked in the serialized error
    const errorString = JSON.stringify(serializedError, null, 2)

    // This test should PASS - Authorization header should be redacted
    expect(errorString).not.toContain('Bearer secret-token')
    expect(errorString).toContain('[hidden]')

    // But we can verify other details are still present
    expect(serializedError.eventId).toBe('test-auth-leak')
    expect((serializedError.error as any).message).toBe('Request failed')

    // Non-sensitive headers should be preserved
    expect(errorString).toContain('Content-Type')
    expect(errorString).toContain('application/json')
    expect(errorString).toContain('x-sanity-app')
  })
})

/**
 * Creates a `DOMException` shaped like the ones browsers hand to the studio: no own properties.
 * Node and jsdom additionally define an own `stack` on construction; browsers do not (verified in
 * Chromium, where `Object.getOwnPropertyNames(new DOMException('x', 'AbortError'))` is `[]`).
 */
function createBrowserLikeDOMException(message: string, name: string): DOMException {
  const error = new DOMException(message, name)
  Reflect.deleteProperty(error, 'stack')
  expect(Object.getOwnPropertyNames(error)).toEqual([])
  return error
}

/**
 * Helper that serializes and then immediately deserializes the provided error so that assertions
 * about the serialization process can be made.
 */
function reassembleError(error: ErrorWithId): Promise<ErrorWithId> {
  return firstValueFrom(
    of(error).pipe(
      serializeError(),
      map((serializedError) => JSON.parse(serializedError)),
    ),
  )
}
