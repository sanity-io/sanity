import {ClientError} from '@sanity/client'
import {expect, test} from 'vitest'

import {isDatasetReadOnlyError, isProjectContentFrozenError} from './datasetWriteErrors'

function clientError(statusCode: number, body: unknown) {
  return new ClientError({
    body,
    headers: {},
    method: 'POST',
    statusCode,
    statusMessage: 'Write blocked',
    url: 'https://example.test/mutate',
  })
}

test.each([
  [isDatasetReadOnlyError, 402, 'datasetReadOnlyError', 'projectContentFrozenError'],
  [isProjectContentFrozenError, 409, 'projectContentFrozenError', 'datasetReadOnlyError'],
] as const)('%p requires status %i and error code %s', (guard, status, code, otherCode) => {
  expect(guard(clientError(status, {error: code}))).toBe(true)
  expect(guard(clientError(403, {error: code}))).toBe(false)
  expect(guard(clientError(status, {error: otherCode}))).toBe(false)
  expect(guard(clientError(status, {error: {type: code}}))).toBe(false)
  expect(guard(clientError(status, code))).toBe(false)
  expect(guard(clientError(status, null))).toBe(false)
  expect(guard(Object.assign(clientError(status, {}), {message: code}))).toBe(false)
  expect(guard(new Error(code))).toBe(false)
  expect(guard({statusCode: status, response: {body: {error: code}}})).toBe(false)
})
