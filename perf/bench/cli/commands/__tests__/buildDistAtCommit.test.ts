import {describe, expect, it} from 'vitest'
import {parse} from 'yaml'

import {
  packedDirectDependencies,
  scrubUnauthorizedLockfileLinks,
  sparseCheckoutPaths,
  tarballFilename,
  withOverrides,
} from '../buildDistAtCommit'

describe('tarballFilename', () => {
  it('matches pnpm pack naming for scoped and unscoped packages', () => {
    expect(tarballFilename('sanity', '6.12.0')).toBe('sanity-6.12.0.tgz')
    expect(tarballFilename('@sanity/types', '6.12.0')).toBe('sanity-types-6.12.0.tgz')
  })
})

describe('withOverrides', () => {
  const yaml = [
    'packages:',
    '  - perf/*',
    '',
    '# keep vitest on the catalog version',
    'overrides:',
    "  vitest: 'catalog:'",
    '',
    'preferWorkspacePackages: true',
    '',
  ].join('\n')

  it('merges into an existing overrides block, keeping its entries and the rest of the file', () => {
    const result = withOverrides(yaml, {
      'sanity': 'file:/t/sanity.tgz',
      '@sanity/types': 'file:/t/types.tgz',
    })
    expect(parse(result)).toEqual({
      packages: ['perf/*'],
      overrides: {
        'vitest': 'catalog:',
        'sanity': 'file:/t/sanity.tgz',
        '@sanity/types': 'file:/t/types.tgz',
      },
      preferWorkspacePackages: true,
    })
    expect(result).toContain('# keep vitest on the catalog version')
  })

  it('creates the block when there is none', () => {
    expect(parse(withOverrides('packages:\n  - perf/*\n', {sanity: 'file:/t/sanity.tgz'}))).toEqual(
      {
        packages: ['perf/*'],
        overrides: {sanity: 'file:/t/sanity.tgz'},
      },
    )
  })
})

describe('packedDirectDependencies', () => {
  it('returns the manifest dependencies a tarball replaces, across dependency kinds', () => {
    const manifest = {
      name: 'bench',
      dependencies: {
        'sanity': 'workspace:*',
        'react': 'catalog:',
        '@sanity/mutator': 'workspace:*',
      },
      devDependencies: {'@sanity/types': 'workspace:*', 'vitest': 'catalog:'},
    }
    expect(
      packedDirectDependencies(
        manifest,
        new Set(['sanity', '@sanity/mutator', '@sanity/types', '@sanity/schema']),
      ),
    ).toEqual(['@sanity/mutator', '@sanity/types', 'sanity'])
  })

  it('is empty when nothing packed is a direct dependency', () => {
    expect(
      packedDirectDependencies({name: 'x', dependencies: {react: '19'}}, new Set(['sanity'])),
    ).toEqual([])
  })
})

describe('sparseCheckoutPaths', () => {
  const projects = [
    {name: 'sanity-root', version: '6.0.0', path: '/repo', private: true},
    {name: 'bench', version: '6.0.0', path: '/repo/perf/bench', private: true},
    {name: '@repo/utils', version: '6.0.0', path: '/repo/packages/@repo/utils', private: true},
    // Listed twice on purpose: a project selected by both filters must come out once
    {name: '@repo/utils', version: '6.0.0', path: '/repo/packages/@repo/utils', private: true},
    {name: 'sanity', version: '6.0.0', path: '/repo/packages/sanity'},
    {name: '@sanity/types', version: '6.0.0', path: '/repo/packages/@sanity/types'},
  ]

  it('lists repo-relative dirs without the root, the replaced packages, or duplicates', () => {
    expect(
      sparseCheckoutPaths(projects, {
        repoRoot: '/repo',
        replaced: new Set(['sanity', '@sanity/types']),
      }),
    ).toEqual(['packages/@repo/utils', 'perf/bench'])
  })

  it('rejects a project outside the repo root', () => {
    expect(() =>
      sparseCheckoutPaths([{name: 'x', version: '1.0.0', path: '/elsewhere/x'}], {
        repoRoot: '/repo',
        replaced: new Set(),
      }),
    ).toThrow(/outside/)
  })

  it('keeps workspace packages that no tarball replaces', () => {
    expect(
      sparseCheckoutPaths(projects, {repoRoot: '/repo', replaced: new Set(['sanity'])}),
    ).toEqual(['packages/@repo/utils', 'packages/@sanity/types', 'perf/bench'])
  })
})

describe('scrubUnauthorizedLockfileLinks', () => {
  const lockfile = [
    '---',
    "lockfileVersion: '9.0'",
    '',
    'snapshots:',
    '',
    "  'keep@1.0.0':",
    '    dependencies:',
    '      react: 19.0.0',
    '',
    "  'plugin@1.0.0(sanity@packages+sanity)':",
    '    dependencies:',
    '      sanity: link:packages/sanity',
    '      react: 19.0.0',
    '',
    "  'also@1.0.0':",
    '    optionalDependencies:',
    '      "@sanity/types": link:packages/@sanity/types',
    '',
    "  'untouched-link@1.0.0':",
    '    dependencies:',
    '      "@repo/utils": link:packages/@repo/utils',
    '',
  ].join('\n')

  it('rewrites link targets for replaced packages to their file: overrides', () => {
    const scrubbed = scrubUnauthorizedLockfileLinks(
      lockfile,
      new Map([
        ['packages/sanity', 'file:/tmp/sanity.tgz'],
        ['packages/@sanity/types', 'file:/tmp/types.tgz'],
      ]),
    )
    expect(scrubbed).toContain('sanity: file:/tmp/sanity.tgz')
    expect(scrubbed).toContain('"@sanity/types": file:/tmp/types.tgz')
    expect(scrubbed).toContain('link:packages/@repo/utils')
    expect(scrubbed).not.toContain('link:packages/sanity')
    expect(scrubbed).not.toContain('link:packages/@sanity/types')
    // Snapshot keys (peer suffixes) stay put for pnpm update to re-resolve
    expect(scrubbed).toContain('plugin@1.0.0(sanity@packages+sanity)')
  })

  it('is a no-op when nothing is replaced', () => {
    expect(scrubUnauthorizedLockfileLinks(lockfile, new Map())).toBe(lockfile)
  })
})
