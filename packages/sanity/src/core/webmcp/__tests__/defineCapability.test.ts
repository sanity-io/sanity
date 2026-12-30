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
})
