import {describe, expect, test} from 'vitest'

import {DEFAULT_MANIFEST} from '../../config'
import {expandPath, loadManifest, selectShots, validateManifest} from '../load'
import {type StateManifest} from '../types'

function manifest(overrides: Partial<StateManifest> = {}): StateManifest {
  return {
    version: 1,
    workspace: '/test',
    clock: '2026-01-15T10:00:00Z',
    seed: 1,
    viewports: {desktop: {width: 1440, height: 900}, mobile: {width: 390, height: 844}},
    documents: {doc: {type: 'author', id: 'abc'}},
    surfaces: [
      {
        id: 'navbar',
        title: 'Navbar',
        phase: 'B',
        states: [
          {id: 'menu', title: 'Menu', path: '/structure', steps: [{click: 'button'}]},
          {
            id: 'doc',
            title: 'Doc',
            path: '/intent/edit/id={doc};type=author',
            viewports: ['desktop'],
          },
        ],
      },
      {id: 'tools', title: 'Tools', phase: 'D', states: [{id: 'root', title: 'Root', path: '/x'}]},
    ],
    keyboardWalks: [],
    ...overrides,
  }
}

describe('the committed state manifest', () => {
  test('is valid', () => {
    expect(() => loadManifest(DEFAULT_MANIFEST)).not.toThrow()
  })
})

describe('validateManifest', () => {
  test('reports unknown placeholders, duplicate ids and steps with two actions', () => {
    const broken = manifest()
    broken.surfaces[0].states.push(
      {id: 'menu', title: 'Again', path: '/intent/edit/id={missing};type=author'},
      {id: 'two-actions', title: 'Two', path: '/', steps: [{click: 'a', hover: 'b'}]},
    )
    expect(() => validateManifest(broken)).toThrow(/duplicate[\s\S]*missing[\s\S]*two-actions/i)
  })
})

describe('selectShots', () => {
  test('expands states across schemes and their viewports, filtered by phase', () => {
    const ids = selectShots(manifest(), {phases: ['B']}).map((job) => job.id)
    expect(ids).toEqual([
      'navbar.menu--light-desktop',
      'navbar.menu--dark-desktop',
      'navbar.menu--light-mobile',
      'navbar.menu--dark-mobile',
      'navbar.doc--light-desktop',
      'navbar.doc--dark-desktop',
    ])
  })

  test('matches state patterns with wildcards', () => {
    const ids = selectShots(manifest(), {
      phases: ['B', 'C', 'D'],
      states: ['tools.*'],
      schemes: ['dark'],
      viewports: ['mobile'],
    }).map((job) => job.id)
    expect(ids).toEqual(['tools.root--dark-mobile'])
  })
})

describe('expandPath', () => {
  test('prefixes the workspace and fills document placeholders', () => {
    expect(expandPath(manifest(), '/intent/edit/id={doc};type=author')).toBe(
      '/test/intent/edit/id=abc;type=author',
    )
  })
})
