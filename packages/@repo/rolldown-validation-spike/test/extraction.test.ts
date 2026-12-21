import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, test} from 'vitest'

import {extractValidation} from '../src/extractValidation'
import {runSimpleCompileInPlainNode, runStandaloneBundleInPlainNode} from '../src/runBenchmark'

const THIS_DIR = path.dirname(fileURLToPath(import.meta.url))
const PACKAGE_ROOT = path.resolve(THIS_DIR, '..')
const REPO_ROOT = path.resolve(PACKAGE_ROOT, '..', '..', '..')

function fixturePath(rel: string): string {
  return path.join(PACKAGE_ROOT, 'fixtures', rel)
}

function testStudioPath(rel: string): string {
  return path.join(REPO_ROOT, 'dev/test-studio/schema', rel)
}

describe('Rolldown colocated validation extraction spike (PALS-315)', () => {
  test(
    'ast-prune emits zero-UI schema-only & standalone bundles for realistic colocated schema',
    {
      timeout: 30_000,
    },
    async () => {
      const target = {
        kind: 'types' as const,
        entryFiles: [{path: fixturePath('colocated/articleColocated.tsx')}],
      }

      const schemaOnly = await extractValidation({
        target,
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })

      expect(schemaOnly.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(schemaOnly.forbiddenModules).toEqual([])
      expect(schemaOnly.code).not.toContain('react')
      expect(schemaOnly.code).not.toContain('@sanity/ui')
      expect(schemaOnly.code).not.toContain('@sanity/icons')
      expect(schemaOnly.code).not.toContain('Custom Colocated Headline Component Marker')
      expect(schemaOnly.code).not.toContain('Inline Article Schedule Input Marker')
      expect(schemaOnly.code).not.toContain('inline-pt-plugins')

      const standalone = await extractValidation({
        target,
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })

      expect(standalone.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(standalone.forbiddenModules).toEqual([])

      const nodeRun = runStandaloneBundleInPlainNode(standalone.code)
      expect(nodeRun.ok).toBe(true)
      expect(nodeRun.validCount).toBe(0)
      expect(nodeRun.invalidPaths).toEqual(
        expect.arrayContaining([
          'title',
          'slug',
          'editorialCode',
          'status',
          'schedule.endDate',
          'canonicalUrl',
          'leadAuthor',
          'body',
        ]),
      )
      expect(nodeRun.invalidMessages).toEqual(
        expect.arrayContaining([
          'Editorial code ED-9999 is already in use',
          'End date must be after publish date',
          'Canonical URL check failed (404)',
          'Shortened link domain "bit.ly" is not allowed in article body',
        ]),
      )
    },
  )

  test(
    'naive treeshake without AST pruning retains UI packages and custom components',
    {
      timeout: 30_000,
    },
    async () => {
      const target = {
        kind: 'types' as const,
        entryFiles: [{path: fixturePath('colocated/articleColocated.tsx')}],
      }

      const headlessTreeshake = await extractValidation({
        target,
        technique: 'treeshake-headless-sanity',
        bundleMode: 'schema-only',
      })

      expect(headlessTreeshake.forbiddenModules.length).toBeGreaterThan(0)
      expect(headlessTreeshake.code).toContain('Custom Colocated Headline Component Marker')
      expect(headlessTreeshake.code).toContain('Inline Article Schedule Input Marker')
    },
  )

  test(
    'stub-imports avoids UI package crashes but still leaks local custom component code',
    {
      timeout: 30_000,
    },
    async () => {
      const target = {
        kind: 'types' as const,
        entryFiles: [{path: fixturePath('colocated/articleColocated.tsx')}],
      }

      const stubbed = await extractValidation({
        target,
        technique: 'stub-imports',
        bundleMode: 'standalone',
      })

      expect(stubbed.code).toContain('Custom Colocated Headline Component Marker')
      expect(stubbed.code).toContain('Inline Article Schedule Input Marker')
      expect(stubbed.forbiddenModules.length).toBeGreaterThan(0)

      const nodeRun = runStandaloneBundleInPlainNode(stubbed.code)
      expect(nodeRun.ok).toBe(true)
    },
  )

  test(
    'audit flags globalThis browser globals, ignores loop-scoped shadows, and wildcard entries dedupe and flatten',
    {timeout: 30_000},
    async () => {
      const case11 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case11-global-this-dom.ts')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case11.diagnostics.some((d) => d.code === 'BROWSER_GLOBAL_IN_VALIDATION')).toBe(true)

      const case12 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case12-loop-local-shadows-global.ts')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case12.diagnostics.some((d) => d.code === 'BROWSER_GLOBAL_IN_VALIDATION')).toBe(true)

      const case13 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {path: fixturePath('cases/case13-wildcard/other.ts')},
            {path: fixturePath('cases/case13-wildcard/types.ts'), exportName: '*'},
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      for (const type of ['wildcardA', 'wildcardB', 'wildcardOther']) {
        const run = runSimpleCompileInPlainNode(case13.code, {_id: 'd1', _type: type})
        expect(run.ok).toBe(true)
        expect(run.markers?.length).toBe(1)
      }
    },
  )

  test(
    'case01 vs case02: imported UI module DOM side effect is dropped while schema top-level DOM is flagged',
    {
      timeout: 30_000,
    },
    async () => {
      const case01 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case01-dom-side-effect-in-ui-module.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case01.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const case01Run = runSimpleCompileInPlainNode(case01.code, {
        _id: 'd1',
        _type: 'case01Doc',
        headline: 'ab',
      })
      expect(case01Run.ok).toBe(true)
      expect(case01Run.markers?.length).toBe(1)

      // Under stub-imports, case01 fails at runtime in Node because the UI file itself still executes
      const case01Stubbed = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case01-dom-side-effect-in-ui-module.tsx')}],
        },
        technique: 'stub-imports',
        bundleMode: 'standalone',
      })
      const case01StubRun = runSimpleCompileInPlainNode(case01Stubbed.code)
      expect(case01StubRun.ok).toBe(false)
      expect(case01StubRun.error).toContain('window is not defined')

      // Case 02: DOM side effect at top-level of schema file itself fails & is flagged under ast-prune too
      const case02 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case02-dom-side-effect-in-schema-top-level.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case02.diagnostics.some((d) => d.code === 'BROWSER_GLOBAL_IN_VALIDATION')).toBe(true)
      expect(runSimpleCompileInPlainNode(case02.code).ok).toBe(false)
    },
  )

  test(
    'case03a vs case03b: mixed helper with separate exports succeeds; UI-coupled closure fails cleanly',
    {
      timeout: 30_000,
    },
    async () => {
      const case03a = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case03a-shared-helper-separate-exports.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case03a.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const run3a = runSimpleCompileInPlainNode(case03a.code, {
        _id: 'd1',
        _type: 'case03aDoc',
        sku: 'bad',
      })
      expect(run3a.ok).toBe(true)
      expect(run3a.markers?.[0]?.message).toContain('AAA-000')

      const case03b = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case03b-shared-helper-closure-ui.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case03b.diagnostics.some((d) => d.code === 'FORBIDDEN_MODULE_RETAINED')).toBe(true)
    },
  )

  test(
    'case04a vs case04b: pure dynamic schema factory works; spread UI object leaks & flags',
    {
      timeout: 30_000,
    },
    async () => {
      const case04a = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case04a-dynamic-factory-pure.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case04a.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const run4a = runSimpleCompileInPlainNode(case04a.code, {
        _id: 'd1',
        _type: 'catalogItem',
        code: 'ab',
      })
      expect(run4a.ok).toBe(true)
      expect(run4a.markers?.length).toBe(1)

      const case04b = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case04b-dynamic-factory-spread-ui.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case04b.diagnostics.some((d) => d.code === 'FORBIDDEN_MODULE_RETAINED')).toBe(true)
    },
  )

  test(
    'case05: sanity.config.ts with UI plugins & custom definePlugin resolves cleanly; opaque plugin flags',
    {
      timeout: 30_000,
    },
    async () => {
      const configRes = await extractValidation({
        target: {
          kind: 'config',
          configFile: fixturePath('cases/case05-plugin-config.tsx'),
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(configRes.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const runCfg = runSimpleCompileInPlainNode(configRes.code, {
        _id: 'd1',
        _type: 'pluginNote',
        summary: 'hi',
      })
      expect(runCfg.ok).toBe(true)
      expect(runCfg.markers?.length).toBe(1)

      const opaquePath = fixturePath('cases/case05b-opaque-plugin.tsx')
      const opaqueRes = await extractValidation({
        target: {
          kind: 'config',
          configFile: fixturePath('cases/case05b-opaque-plugin-config.tsx'),
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
        skipPrunePaths: [opaquePath],
      })
      expect(opaqueRes.diagnostics.some((d) => d.code === 'FORBIDDEN_MODULE_RETAINED')).toBe(true)
    },
  )

  test(
    'case06 & case07 & case09 & case10: UI capture, barrel exports, DOM in validation, crossDatasetReference',
    {
      timeout: 30_000,
    },
    async () => {
      const case06 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case06-validation-captures-ui.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case06.diagnostics.some((d) => d.code === 'VALIDATION_CONTAINS_JSX')).toBe(true)
      expect(case06.diagnostics.some((d) => d.code === 'FORBIDDEN_MODULE_RETAINED')).toBe(true)

      const case07a = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {path: fixturePath('cases/case07-barrel/barrel.ts'), exportName: 'barrelArticle'},
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case07a.diagnostics.filter((d) => d.severity === 'error')).toEqual([])

      const case07b = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case07-barrel/barrel.ts'), exportName: '*'}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case07b.diagnostics.some((d) => d.code === 'FORBIDDEN_MODULE_RETAINED')).toBe(true)

      const case09 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case09-dom-in-validation.ts')}],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(case09.diagnostics.some((d) => d.code === 'BROWSER_GLOBAL_IN_VALIDATION')).toBe(true)

      const case10 = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case10-cross-dataset-reference.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(case10.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const run10 = runSimpleCompileInPlainNode(case10.code, {_id: 'd1', _type: 'case10Doc'})
      expect(run10.ok).toBe(true)
      expect(run10.markers?.length).toBe(1)
    },
  )

  test(
    'case08: flags currentUser in validation, hidden, and helper; allows readOnly control',
    {
      timeout: 30_000,
    },
    async () => {
      for (const file of [
        'cases/case08a-current-user-validation.ts',
        'cases/case08b-current-user-hidden.ts',
        'cases/case08c-current-user-helper.ts',
      ]) {
        const res = await extractValidation({
          target: {kind: 'types', entryFiles: [{path: fixturePath(file)}]},
          technique: 'ast-prune',
          bundleMode: 'schema-only',
        })
        expect(res.diagnostics.some((d) => d.code === 'UNSUPPORTED_CURRENT_USER')).toBe(true)
      }

      const control = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: fixturePath('cases/case08d-current-user-readonly-only.ts')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(control.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const runControl = runSimpleCompileInPlainNode(control.code, {
        _id: 'd1',
        _type: 'case08dDoc',
        auditTag: 'x',
      })
      expect(runControl.ok).toBe(true)
      expect(runControl.markers?.length).toBe(1)
    },
  )

  test(
    'real dev/test-studio schemas extract and execute headlessly or flag unsupported patterns accurately',
    {
      timeout: 30_000,
    },
    async () => {
      const author = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: testStudioPath('author.ts')}, {path: testStudioPath('book.ts')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(author.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const authorRun = runSimpleCompileInPlainNode(author.code, {
        _id: 'a1',
        _type: 'author',
        role: 'developer',
      })
      expect(authorRun.ok).toBe(true)
      expect(authorRun.markers?.some((m) => m.message === 'Required')).toBe(true)

      const slugs = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {path: testStudioPath('standard/slugs.ts')},
            {path: testStudioPath('standard/slugs.ts'), exportName: 'slugAlias'},
            {path: testStudioPath('debug/experiment.js')},
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(slugs.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(runSimpleCompileInPlainNode(slugs.code, {_id: 's1', _type: 'slugsTest'}).ok).toBe(true)

      const patches = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [{path: testStudioPath('debug/customInputsWithPatches.tsx')}],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(patches.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(runSimpleCompileInPlainNode(patches.code).ok).toBe(true)

      const twoArg = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {
              path: testStudioPath('debug/twoArgValidationRepro.ts'),
              exportName: 'twoArgValidationRepro',
            },
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(twoArg.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      const twoArgRun = runSimpleCompileInPlainNode(twoArg.code, {
        _id: 't1',
        _type: 'twoArgValidationRepro',
        hideFields: true,
        link: 'https://sanity.io',
        amount: 2,
        tags: ['a'],
        // conditionalUrl & label intentionally omitted because hideFields === true -> hidden -> Rule.skip()
      })
      expect(twoArgRun.ok).toBe(true)
      expect(twoArgRun.markers).toEqual([])

      const videos = await extractValidation({
        target: {kind: 'types', entryFiles: [{path: testStudioPath('standard/videos.ts')}]},
        technique: 'ast-prune',
        bundleMode: 'standalone',
      })
      expect(videos.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(runSimpleCompileInPlainNode(videos.code, {_id: 'v1', _type: 'videosTest'}).ok).toBe(
        true,
      )

      const hiddenUser = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {
              path: testStudioPath('debug/hiddenCurrentUserTest.ts'),
              exportName: 'hiddenCurrentUserTest',
            },
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(hiddenUser.diagnostics.some((d) => d.code === 'UNSUPPORTED_CURRENT_USER')).toBe(true)

      const longVal = await extractValidation({
        target: {
          kind: 'types',
          entryFiles: [
            {
              path: testStudioPath('debug/longValidation.ts'),
              exportName: 'longValidationTestType',
            },
          ],
        },
        technique: 'ast-prune',
        bundleMode: 'schema-only',
      })
      expect(longVal.diagnostics.some((d) => d.code === 'BROWSER_GLOBAL_IN_VALIDATION')).toBe(true)
    },
  )
})
