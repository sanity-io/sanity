import {describe, expect, it} from 'vitest'

import {
  getActionErrorMessage,
  getReferencingDocumentCount,
  isInsufficientPermissionsError,
} from '../variantActionErrors'

/** Shape `@sanity/client` gives a mutation error: `details` is the response body's `error`. */
function clientError(details: unknown) {
  return Object.assign(new Error('request failed'), {details})
}

describe('isInsufficientPermissionsError', () => {
  it('detects the error type at the top level of the details', () => {
    expect(
      isInsufficientPermissionsError(
        clientError({
          type: 'insufficientPermissionsError',
          description: 'Insufficient permissions',
        }),
      ),
    ).toBe(true)
  })

  it('detects the error type nested in mutation error items', () => {
    expect(
      isInsufficientPermissionsError(
        clientError({
          type: 'mutationError',
          description: 'transaction failed: Insufficient permissions; permission "delete" required',
          items: [{index: 0, error: {type: 'insufficientPermissionsError', permission: 'delete'}}],
        }),
      ),
    ).toBe(true)
  })

  it('is false for other errors', () => {
    expect(isInsufficientPermissionsError(new Error('network down'))).toBe(false)
    expect(
      isInsufficientPermissionsError(
        clientError({type: 'mutationError', description: 'nope', items: [{index: 0}]}),
      ),
    ).toBe(false)
    expect(isInsufficientPermissionsError(undefined)).toBe(false)
  })
})

describe('getReferencingDocumentCount', () => {
  it('counts the documents still referencing the definition, one per document group', () => {
    // The server lists every referencing version (one per bundle, possibly repeated); the Studio
    // counts document groups, so the two versions of `article-1` count once.
    const error = clientError({
      type: 'mutationError',
      description: 'Mutation failed: Document "_.variants.a" cannot be deleted …',
      items: [
        {
          index: 0,
          error: {
            type: 'documentHasExistingReferencesError',
            id: '_.variants.a',
            referencingIDs: [
              'versions.scopeA.article-1',
              'versions.scopeA.article-1',
              'versions.scopeB.article-1',
              'versions.scopeA.article-2',
            ],
          },
        },
      ],
    })

    expect(getReferencingDocumentCount(error)).toBe(2)
  })

  it('is undefined when the server did not list the referencing documents', () => {
    expect(
      getReferencingDocumentCount(
        clientError({
          type: 'mutationError',
          description: 'nope',
          items: [{index: 0, error: {type: 'documentHasExistingReferencesError'}}],
        }),
      ),
    ).toBeUndefined()
    expect(
      getReferencingDocumentCount(
        clientError({
          type: 'mutationError',
          description: 'nope',
          items: [
            {index: 0, error: {type: 'documentHasExistingReferencesError', referencingIDs: []}},
          ],
        }),
      ),
    ).toBeUndefined()
  })

  it('is undefined for other errors', () => {
    expect(getReferencingDocumentCount(new Error('network down'))).toBeUndefined()
    expect(
      getReferencingDocumentCount(
        clientError({
          type: 'mutationError',
          description: 'nope',
          items: [{index: 0, error: {type: 'insufficientPermissionsError'}}],
        }),
      ),
    ).toBeUndefined()
  })
})

describe('getActionErrorMessage', () => {
  const reason = 'Document "a" cannot be deleted as there are references to it from "b"'

  it('leaves out item descriptions the top-level description already contains', () => {
    const error = Object.assign(
      clientError({
        type: 'mutationError',
        description: `Mutation failed: ${reason}`,
        items: [
          {index: 0, error: {type: 'documentHasExistingReferencesError', description: reason}},
        ],
      }),
      {traceId: 'trace-1'},
    )

    expect(getActionErrorMessage(error)).toBe(`Mutation failed: ${reason} (traceId: trace-1)`)
  })

  it('lists item descriptions that add information', () => {
    const error = clientError({
      type: 'mutationError',
      description: `Mutation failed: ${reason}`,
      items: [
        {index: 0, error: {description: reason}},
        {index: 1, error: {description: 'Document "c" is locked'}},
      ],
    })

    expect(getActionErrorMessage(error)).toBe(
      `Mutation failed: ${reason}:\n- Document "c" is locked`,
    )
  })

  it('keeps the client message for errors other than mutation and action errors', () => {
    const error = Object.assign(new Error('GROQ query parse error:\n> 1 | *[\n    | ^'), {
      details: {type: 'queryParseError', description: 'unexpected end of query'},
    })

    expect(getActionErrorMessage(error)).toBe(error.message)
  })

  it('falls back to the error message when there are no details', () => {
    expect(getActionErrorMessage(new Error('network down'))).toBe('network down')
    expect(getActionErrorMessage(clientError({type: 'mutationError'}))).toBe('request failed')
  })
})
