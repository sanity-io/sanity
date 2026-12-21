import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, test} from 'vitest'

import {buildValidationBundle} from '../src/build'

const here = path.dirname(fileURLToPath(import.meta.url))
const schemaFile = path.join(here, '../fixtures/sanity.schema.ts')

describe('the headless validation bundle', () => {
  test(
    'bundles sanity.schema.ts as it is, with no React, UI, Studio or DOM code',
    {timeout: 60_000},
    async () => {
      const bundle = await buildValidationBundle({schemaFile})

      expect(bundle.purity).toEqual({
        clean: true,
        bannedModules: [],
        bannedCode: [],
        domGlobals: {},
        unguardedDomGlobals: [],
        imports: [],
      })
      expect(bundle.modules).toContain(
        'packages/@repo/split-schema-spike/fixtures/sanity.schema.ts',
      )
      expect(bundle.modules.some((module) => module.startsWith('packages/sanity/'))).toBe(false)
      expect(bundle.modules.some((module) => module.includes('sanity.config'))).toBe(false)

      expect(bundle.sizes.minifiedBytes).toBeLessThan(bundle.sizes.rawBytes)
      expect(bundle.sizes.gzipBytes).toBeLessThan(bundle.sizes.minifiedBytes)
      // A budget, so that a leak shows up as a failure even where the audit has no rule for it
      expect(bundle.sizes.gzipBytes).toBeLessThan(90_000)
    },
  )

  test('the published packages bundle clean too', {timeout: 60_000}, async () => {
    const bundle = await buildValidationBundle({schemaFile, resolveFrom: 'published'})
    const sanityModules = bundle.modules.filter((module) => module.startsWith('packages/@sanity/'))
    expect(sanityModules.length).toBeGreaterThan(0)
    expect(
      sanityModules.filter((module) => !/^packages\/@sanity\/[^/]+\/lib\//.test(module)),
    ).toEqual([])
    expect(bundle.purity.clean).toBe(true)
    expect(bundle.purity.unguardedDomGlobals).toEqual([])
  })

  test('the rules alone, for a host that ships the runtime', {timeout: 60_000}, async () => {
    const bundle = await buildValidationBundle({schemaFile, runtime: 'external'})
    expect(bundle.purity.clean).toBe(true)
    expect(
      bundle.modules.filter(
        (module) =>
          !module.startsWith('\0') && !module.startsWith('packages/@repo/split-schema-spike/'),
      ),
    ).toEqual([])
    expect(bundle.sizes.gzipBytes).toBeLessThan(10_000)
  })

  test(
    'the audit catches a model that imports UI and touches the DOM',
    {timeout: 60_000},
    async () => {
      const bundle = await buildValidationBundle({
        schemaFile: path.join(here, '../fixtures/impure.schema.ts'),
      })

      expect(bundle.purity.clean).toBe(false)
      expect(bundle.purity.bannedModules).toEqual(
        expect.arrayContaining([
          expect.stringMatching(/fixtures\/components\/HeadlineInput\.tsx$/),
          expect.stringMatching(/@sanity\/ui|sanity-ui/),
          expect.stringMatching(/node_modules\/.*react/),
        ]),
      )
      // React's own `typeof window` checks count as guards, so the read is found but not flagged
      expect(bundle.purity.domGlobals.window?.reads).toBeGreaterThan(0)
    },
  )
})
