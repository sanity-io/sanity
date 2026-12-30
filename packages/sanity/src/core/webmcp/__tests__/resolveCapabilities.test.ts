import {defineField} from '@sanity/types'
import {afterEach, beforeEach, describe, expect, test, vi} from 'vitest'

import {defineCapability} from '../defineCapability'
import {resolveCapabilities} from '../resolveCapabilities'
import {type Capability} from '../types'

const base = {title: 'Title', description: 'Description', run: () => null}
const valid = defineCapability({...base, name: 'review', target: 'studio'})

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('resolveCapabilities', () => {
  test('keeps one of a capability listed twice, and both of two with the same name', () => {
    const other = {...valid}

    expect(resolveCapabilities([valid, other, valid])).toEqual([valid, other])
    expect(console.error).not.toHaveBeenCalled()
  })

  test.each(['Review', '1st', 'request-review', '', 'a'.repeat(65), 'studio_open'])(
    'leaves out the name "%s" and keeps the others',
    (name) => {
      const invalid = defineCapability({...base, name, target: 'studio'})

      expect(resolveCapabilities([invalid, valid])).toEqual([valid])
      expect(console.error).toHaveBeenCalledWith(expect.stringContaining('is left out'))
    },
  )

  test('reserves the target fields on document capabilities only', () => {
    const input = [defineField({name: 'documentId', type: 'string'})]
    const forDocument = defineCapability({...base, name: 'a', target: 'document', input})
    const forStudio = defineCapability({...base, name: 'b', target: 'studio', input})

    expect(resolveCapabilities([forDocument, forStudio])).toEqual([forStudio])
  })

  test('leaves out a plain object', () => {
    expect(resolveCapabilities([{name: 'plain'} as Capability])).toEqual([])
  })
})
