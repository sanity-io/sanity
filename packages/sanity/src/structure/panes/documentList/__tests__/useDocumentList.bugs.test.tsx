import {act} from '@testing-library/react'
import {throwError} from 'rxjs'
import {afterEach, describe, expect, it, vi} from 'vitest'

import {createListTestClient} from './listTestClient'
import {clientError, renderDocumentList} from './renderDocumentList'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useDocumentList, known bugs', () => {
  it.fails('does not retry a search the API rejects as invalid', async () => {
    const {client, searches} = createListTestClient({
      respond: () => throwError(() => clientError(400)),
    })

    await renderDocumentList(client, {fakeTimers: true})
    await act(() => vi.advanceTimersByTimeAsync(10_000))

    expect(searches()).toHaveLength(1)
  })
})
