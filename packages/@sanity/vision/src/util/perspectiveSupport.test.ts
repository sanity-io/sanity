import {describe, expect, it} from 'vitest'

import {getUnsupportedPerspective} from './perspectiveSupport'

describe('getUnsupportedPerspective', () => {
  it('has nothing to report while there is no perspective to send', () => {
    expect(getUnsupportedPerspective('v1', undefined)).toBeUndefined()
    expect(getUnsupportedPerspective('v1999-01-01', undefined)).toBeUndefined()
  })

  it('refuses every perspective before v2021-03-25, v1 included', () => {
    const expected = {kind: 'perspective', requiredApiVersion: 'v2021-03-25'}
    for (const version of ['v1', 'v1999-01-01', 'v2021-03-24']) {
      expect(getUnsupportedPerspective(version, 'published')).toEqual(expected)
      expect(getUnsupportedPerspective(version, 'drafts')).toEqual(expected)
      expect(getUnsupportedPerspective(version, 'raw')).toEqual(expected)
      expect(getUnsupportedPerspective(version, ['drafts'])).toEqual(expected)
    }
  })

  it('takes the named perspectives from v2021-03-25 on', () => {
    for (const version of ['v2021-03-25', 'v2022-03-07', 'v2025-02-18', 'v2025-02-19', 'vX']) {
      expect(getUnsupportedPerspective(version, 'published')).toBeUndefined()
      expect(getUnsupportedPerspective(version, 'drafts')).toBeUndefined()
      expect(getUnsupportedPerspective(version, 'raw')).toBeUndefined()
      expect(getUnsupportedPerspective(version, ['drafts'])).toBeUndefined()
    }
  })

  it('refuses a stack with releases before v2025-02-19', () => {
    const expected = {kind: 'release', requiredApiVersion: 'v2025-02-19'}
    for (const version of ['v1', 'v2021-03-25', 'v2022-03-07', 'v2025-02-18']) {
      expect(getUnsupportedPerspective(version, ['rSpring', 'drafts'])).toEqual(expected)
    }
  })

  it('takes a stack with releases from v2025-02-19 on', () => {
    for (const version of ['v2025-02-19', 'v2025-08-18', 'vX']) {
      expect(getUnsupportedPerspective(version, ['rSpring', 'drafts'])).toBeUndefined()
    }
  })

  it('has no verdict on a version that does not parse', () => {
    expect(getUnsupportedPerspective('v20', 'published')).toBeUndefined()
    expect(getUnsupportedPerspective('', ['rSpring', 'drafts'])).toBeUndefined()
  })
})
