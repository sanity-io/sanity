import {defineField} from '@sanity/types'
import {describe, expect, test} from 'vitest'

import {defineCapability} from '../defineCapability'

const base = {title: 'Title', description: 'Description', run: () => null}

describe('defineCapability', () => {
  test('asks for confirmation by default and has no input', () => {
    expect(defineCapability({...base, name: 'a', target: 'studio'})).toMatchObject({
      effect: 'consequential',
      input: [],
    })
  })

  test.each(['Review', '1st', 'request-review', '', 'a'.repeat(65)])(
    'rejects the name "%s"',
    (name) => {
      expect(() => defineCapability({...base, name, target: 'studio'})).toThrow(
        'Invalid capability name',
      )
    },
  )

  test('reserves the prefix of the built-in tools', () => {
    expect(() => defineCapability({...base, name: 'studio_open', target: 'studio'})).toThrow(
      'reserved for built-in tools',
    )
  })

  test('reserves the target fields on document capabilities only', () => {
    const input = [defineField({name: 'documentId', type: 'string'})] as const

    expect(() => defineCapability({...base, name: 'a', target: 'document', input})).toThrow(
      'Invalid input field "documentId"',
    )
    expect(() => defineCapability({...base, name: 'a', target: 'studio', input})).not.toThrow()
  })
})
