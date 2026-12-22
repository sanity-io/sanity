import {describe, expect, test} from 'vitest'

import {type DistTagRegistry, moveDistTags} from './moveDistTags'

const NAMES = [
  'groq',
  '@sanity/access-ui',
  '@sanity/diff',
  '@sanity/types',
  '@sanity/mutator',
  '@sanity/schema',
  '@sanity/util',
  '@sanity/validation',
  'sanity',
  '@sanity/vision',
]
const PREVIOUS = '6.28.0-next.50'
const VERSION = '6.28.0-next.51'

// The registry state right after a release published under its holding tag
function publishedRegistry(): Map<string, Record<string, string>> {
  return new Map(NAMES.map((name) => [name, {'next': PREVIOUS, 'pending-next': VERSION}]))
}

// Applies writes to `state` and throws on the `failAt`-th write, as a failed `pnpm dist-tag` does
function registryFailingAt(
  state: Map<string, Record<string, string>>,
  failAt = Infinity,
): DistTagRegistry & {writes: number} {
  const registry = {
    writes: 0,
    read: async (name: string) => ({...state.get(name)}),
    add: async (name: string, version: string, tag: string) => {
      if (registry.writes++ === failAt) throw new Error(`write ${failAt} failed`)
      state.set(name, {...state.get(name), [tag]: version})
    },
    remove: async (name: string, tag: string) => {
      if (registry.writes++ === failAt) throw new Error(`write ${failAt} failed`)
      const {[tag]: _removed, ...rest} = state.get(name) ?? {}
      state.set(name, rest)
    },
  }
  return registry
}

function promote(registry: DistTagRegistry) {
  return moveDistTags({
    names: NAMES,
    version: VERSION,
    tag: 'next',
    holdingTag: 'pending-next',
    registry,
    log: () => {},
  })
}

function isFinished(state: Map<string, Record<string, string>>): boolean {
  return [...state.values()].every(
    (tags) => tags.next === VERSION && tags['pending-next'] !== VERSION,
  )
}

describe('moveDistTags', () => {
  test('moves every tag, drops the holding tag and moves sanity last', async () => {
    const state = publishedRegistry()
    const order: string[] = []
    const registry = registryFailingAt(state)
    await promote({
      ...registry,
      add: async (name, version, tag) => {
        order.push(name)
        await registry.add(name, version, tag)
      },
    })

    expect(isFinished(state)).toBe(true)
    expect(order.at(-1)).toBe('sanity')
  })

  // Every failure point: the workflows treat `sanity` on the version as a finished promotion
  // and skip, so that must imply every package is done, and anything less must be completed by
  // running the promotion again.
  const totalWrites = NAMES.length * 2
  test.each(Array.from({length: totalWrites}, (_, index) => index))(
    'a failure at write %i leaves sanity behind until a re-run finishes it',
    async (failAt) => {
      const state = publishedRegistry()
      await expect(promote(registryFailingAt(state, failAt))).rejects.toThrow()

      const sanityDone = state.get('sanity')?.next === VERSION
      expect(sanityDone).toBe(isFinished(state))
      expect(sanityDone).toBe(false)

      const rerun = registryFailingAt(state)
      await promote(rerun)
      expect(isFinished(state)).toBe(true)
      expect(rerun.writes).toBe(totalWrites - failAt)
    },
  )

  test('a re-run of a finished promotion writes nothing', async () => {
    const state = publishedRegistry()
    await promote(registryFailingAt(state))

    const rerun = registryFailingAt(state)
    await promote(rerun)
    expect(rerun.writes).toBe(0)
  })

  test('never moves a tag back from a newer version, and writes nothing before refusing', async () => {
    const state = publishedRegistry()
    state.set('@sanity/vision', {next: '6.28.0-next.52'})
    const registry = registryFailingAt(state)

    await expect(promote(registry)).rejects.toThrow(/newer 6\.28\.0-next\.52/)
    expect(registry.writes).toBe(0)
  })

  test('leaves the holding tag alone where it points at another version', async () => {
    const state = publishedRegistry()
    state.set('groq', {'next': PREVIOUS, 'pending-next': '6.28.0-next.52'})
    await promote(registryFailingAt(state))

    expect(state.get('groq')).toEqual({'next': VERSION, 'pending-next': '6.28.0-next.52'})
  })

  // `dist-tag rm` removes whatever the tag points at, so a holding tag retagged after the first
  // read must survive
  test('reads the holding tag again right before removing it', async () => {
    const state = publishedRegistry()
    const registry = registryFailingAt(state)
    let groqReads = 0
    await promote({
      ...registry,
      read: async (name) => {
        if (name === 'groq' && groqReads++ === 1) {
          state.set('groq', {...state.get('groq'), 'pending-next': '6.28.0-next.52'})
        }
        return registry.read(name)
      },
    })

    expect(state.get('groq')).toEqual({'next': VERSION, 'pending-next': '6.28.0-next.52'})
  })
})
