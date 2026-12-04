import {describe, expect, it} from 'vitest'

import {getRequestBlocker} from './requestBlocker'

const READY = {query: '*', paramsValid: true, isValidApiVersion: true}

describe('getRequestBlocker', () => {
  it('has nothing to report for a query with valid params and options', () => {
    expect(getRequestBlocker(READY)).toBeUndefined()
  })

  it('reports an empty or blank query', () => {
    expect(getRequestBlocker({...READY, query: ''})).toBe('query')
    expect(getRequestBlocker({...READY, query: ' \n\t'})).toBe('query')
  })

  it('reports invalid params once there is a query', () => {
    expect(getRequestBlocker({...READY, paramsValid: false})).toBe('params')
  })

  it('reports an unusable option once the query and params are fine', () => {
    expect(getRequestBlocker({...READY, isValidApiVersion: false})).toBe('options')
  })

  it('names what to fix first when several things are wrong', () => {
    expect(getRequestBlocker({query: '', paramsValid: false, isValidApiVersion: false})).toBe(
      'query',
    )
    expect(getRequestBlocker({...READY, paramsValid: false, isValidApiVersion: false})).toBe(
      'params',
    )
  })
})
