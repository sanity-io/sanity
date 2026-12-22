import path from 'node:path'

import {describe, expect, it} from 'vitest'

import {assertUniqueBundleDestinations, getBundleUploads} from '../getBundleUploads'

const distDir = path.join('packages', 'sanity', 'dist')
const internals = '_dangerously_use_private_internals_that_do_not_follow_semver'

const files = [
  'index.mjs',
  'router.mjs',
  'router.mjs.map',
  'structure.mjs',
  `${internals}.mjs`,
  `${internals}/hooks.mjs`,
  `${internals}/lazy.mjs`,
  `${internals}/router.mjs`,
  `${internals}/router.mjs.map`,
  `${internals}/structure.mjs`,
]

describe('getBundleUploads()', () => {
  const uploads = getBundleUploads({
    pkg: 'sanity',
    version: '6.26.0',
    distDir,
    filePaths: files.map((file) => path.join(distDir, ...file.split('/'))),
  })

  it('uploads every file to its path below dist, with flat entries unchanged', () => {
    expect(uploads.map(({destination}) => destination)).toEqual(
      files.map((file) => `modules/v1/sanity/6.26.0/bare/${file}`),
    )
  })

  it('never maps two files to the same object', () => {
    const destinations = uploads.map(({destination}) => destination)
    expect(new Set(destinations).size).toBe(destinations.length)
  })

  it('throws when two files would upload to the same object', () => {
    expect(() =>
      assertUniqueBundleDestinations([
        {filePath: 'dist/router.mjs', destination: 'modules/v1/sanity/6.26.0/bare/router.mjs'},
        {
          filePath: `dist/${internals}/router.mjs`,
          destination: 'modules/v1/sanity/6.26.0/bare/router.mjs',
        },
      ]),
    ).toThrow(/would both upload to modules\/v1\/sanity\/6\.26\.0\/bare\/router\.mjs/)
  })
})
