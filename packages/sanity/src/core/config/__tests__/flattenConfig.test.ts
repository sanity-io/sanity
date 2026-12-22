import {describe, expect, it} from 'vitest'

import {definePlugin} from '../definePlugin'
import {flattenConfig} from '../flattenConfig'

const namesOf = (entries: ReturnType<typeof flattenConfig>) =>
  entries.map(({config}) => config.name)

describe('flattenConfig', () => {
  it('returns only the root config when plugins are omitted', () => {
    const flattened = flattenConfig({name: 'root'}, [])

    expect(namesOf(flattened)).toEqual(['root'])
    expect(flattened[0].path).toEqual(['root'])
    expect(flattened[0].config).toMatchObject({name: 'root'})
  })

  it('returns only the root config when plugins is an empty array', () => {
    const flattened = flattenConfig({name: 'root', plugins: []}, [])

    expect(namesOf(flattened)).toEqual(['root'])
    expect(flattened[0].path).toEqual(['root'])
  })

  it('applies nested plugins before their parent and the parent before the root', () => {
    const grandchild = definePlugin({name: 'grandchild'})
    const child = definePlugin({name: 'child', plugins: [grandchild()]})
    const flattened = flattenConfig({name: 'root', plugins: [child()]}, [])

    expect(namesOf(flattened)).toEqual(['grandchild', 'child', 'root'])
    expect(flattened.map(({path}) => path)).toEqual([
      ['root', 'child', 'grandchild'],
      ['root', 'child'],
      ['root'],
    ])
  })

  it('prefixes every path with the provided path argument', () => {
    const child = definePlugin({name: 'child'})
    const flattened = flattenConfig({name: 'root', plugins: [child()]}, ['workspace'])

    expect(flattened.map(({path}) => path)).toEqual([
      ['workspace', 'root', 'child'],
      ['workspace', 'root'],
    ])
  })

  it('keeps sibling plugins in declaration order', () => {
    const first = definePlugin({name: 'first'})
    const second = definePlugin({name: 'second'})
    const flattened = flattenConfig({name: 'root', plugins: [first(), second()]}, [])

    expect(namesOf(flattened)).toEqual(['first', 'second', 'root'])
  })
})
