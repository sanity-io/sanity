import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {afterAll, describe, expect, test} from 'vitest'

import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BLOG_SCHEMA_ENTRY = path.join(PKG_DIR, 'fixtures/blog-studio/schema/index.ts')
const NEGATIVE_DIR = path.join(PKG_DIR, 'fixtures/negative-schemas')

const tempDirs: string[] = []

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix))
  tempDirs.push(dir)
  return dir
}

afterAll(() => {
  for (const dir of tempDirs) {
    fs.rmSync(dir, {recursive: true, force: true})
  }
})

describe('Dual-target Rolldown builds', () => {
  test(
    'validation-only target compiles a headless neutral ESM bundle with 0 UI/React/DOM leakage',
    {timeout: 30_000},
    async () => {
      const outDir = makeTempDir('outliner-val-only-')
      const result = await buildValidationOnlyTarget({
        schemaEntry: BLOG_SCHEMA_ENTRY,
        schemaRootDir: path.join(PKG_DIR, 'fixtures/blog-studio/schema'),
        packageAnchorDir: PKG_DIR,
        outDir,
      })

      expect(result.externalImports).toEqual([])
      expect(result.purityAudit.passed).toBe(true)
      expect(result.purityAudit.leakedModules).toEqual([])
      expect(result.purityAudit.leakedCodePatterns).toEqual([])
      expect(result.purityAudit.leakedDomCalls).toEqual([])
      expect(result.purityAudit.unexpectedExternalImports).toEqual([])

      expect(result.rawBytes).toBeGreaterThan(100_000)
      expect(result.minifiedBytes).toBeGreaterThan(30_000)
      expect(result.minifiedBytes).toBeLessThan(result.rawBytes)
      expect(result.gzippedBytes).toBeLessThan(result.minifiedBytes)
      expect(result.moduleCount).toBeGreaterThan(100)
      expect(result.buildTimeMs).toBeGreaterThan(0)

      // Manifest records every outlined site across the multi-file schema
      expect(result.manifest.mode).toBe('validation-only')
      expect(result.manifest.entries.length).toBe(4)
      const totalSites = result.manifest.entries.reduce((acc, e) => acc + e.sites.length, 0)
      expect(totalSites).toBe(22)

      // Pure dependencies WERE bundled cleanly (e.g. @portabletext/toolkit)
      expect(result.modules.some((m) => m.includes('@portabletext/toolkit'))).toBe(true)
      // Impure studioSession was never imported
      expect(result.modules.some((m) => m.includes('studioSession'))).toBe(false)

      // Bundle executes directly in plain Node ESM with zero externals
      const loaded = await import(result.minifiedOutputPath!)
      const schema = loaded.getValidationSchema()
      expect(schema.get('article')).toBeDefined()
      expect(schema.get('author')).toBeDefined()
      expect(schema.get('category')).toBeDefined()
      expect(schema.get('seo')).toBeDefined()
    },
  )

  test(
    'studio target preserves Studio UI and splits shared pure validation chunks for Web Worker execution',
    {timeout: 30_000},
    async () => {
      const outDir = makeTempDir('outliner-studio-')
      const result = await buildStudioTarget({
        schemaEntry: BLOG_SCHEMA_ENTRY,
        schemaRootDir: path.join(PKG_DIR, 'fixtures/blog-studio/schema'),
        packageAnchorDir: PKG_DIR,
        outDir,
        emitWorker: true,
      })

      // Studio bundle retains React, @sanity/ui, @sanity/icons, styled-components, CSS, preview.prepare
      expect(result.studioChunk.code).toContain('ArticleTitleInput')
      expect(result.studioChunk.code).toContain('ArticleBadgePreview')
      expect(result.studioChunk.code).toContain('SeoScoreWidget')
      expect(result.studioChunk.code).toContain('DocumentTextIcon')
      expect(result.studioChunk.code).toContain('PillBox')
      expect(result.studioChunk.code).toContain('preview:')
      expect(result.studioChunk.imports).toContain('@sanity/ui')
      expect(result.studioChunk.imports.some((imp) => imp.startsWith('@sanity/icons/'))).toBe(true)
      expect(result.studioChunk.imports).toContain('sanity')
      expect(result.cssAssets.length).toBeGreaterThanOrEqual(1)

      // Shared outlined validation chunks exist and pass purity audit
      expect(result.sharedValidationChunks.length).toBeGreaterThanOrEqual(1)
      for (const vc of result.sharedValidationChunks) {
        expect(vc.purityAudit.passed).toBe(true)
        expect(vc.code).toContain('__sanity_val_0')
      }

      // Studio imports the shared validation chunk rather than duplicating validation logic inline
      const sharedFileName = result.sharedValidationChunks[0].fileName
      expect(result.studioChunk.imports.some((imp) => imp.includes(sharedFileName))).toBe(true)

      // Worker chunk imports the same shared validation chunk and passes purity audit
      expect(result.workerChunk).toBeDefined()
      expect(result.workerChunk!.purityAudit.passed).toBe(true)
      expect(result.workerChunk!.imports.some((imp) => imp.includes(sharedFileName))).toBe(true)
      expect(result.workerChunk!.imports).toContain('node:worker_threads')
    },
  )

  test(
    'strict validation-only build fails cleanly with structured diagnostics on negative schemas',
    {timeout: 30_000},
    async () => {
      for (const negFile of [
        'impureReactCapture.tsx',
        'impureWindowAccess.ts',
        'impureCurrentUser.tsx',
        'factoryLocalCapture.ts',
        'transitiveUiImport.tsx',
      ]) {
        await expect(
          buildValidationOnlyTarget({
            schemaEntry: path.join(NEGATIVE_DIR, negFile),
            schemaRootDir: path.join(PKG_DIR, 'fixtures'),
            packageAnchorDir: PKG_DIR,
            strict: true,
          }),
        ).rejects.toThrow(/Sanity validation outliner found/)
      }
    },
  )

  test(
    'studio build refuses to emit a worker schema from modules with skipped validation sites',
    {timeout: 30_000},
    async () => {
      const options = {
        schemaEntry: path.join(NEGATIVE_DIR, 'impureWindowAccess.ts'),
        schemaRootDir: path.join(PKG_DIR, 'fixtures'),
        packageAnchorDir: PKG_DIR,
      }
      await expect(buildStudioTarget({...options, emitWorker: true})).rejects.toThrow(
        /Sanity validation outliner found/,
      )
      await expect(buildValidationOnlyTarget({...options, strict: false})).rejects.toThrow(
        /Sanity validation outliner found/,
      )

      const studioOnly = await buildStudioTarget({...options, emitWorker: false})
      expect(studioOnly.workerChunk).toBeUndefined()
    },
  )

  test(
    'class helpers with TypeScript-only syntax bundle into a runnable validation-only target',
    {timeout: 30_000},
    async () => {
      const outDir = makeTempDir('outliner-class-')
      const entry = path.join(outDir, 'classSchema.ts')
      fs.writeFileSync(
        entry,
        `import {defineField, defineType} from 'sanity'
interface Checker { check(value: string): boolean }
abstract class BaseChecker implements Checker {
  abstract check(value: string): boolean
}
class MinLength extends BaseChecker {
  private readonly cache = new Map<string, boolean>()
  constructor(private readonly min: number, public label?: string) {
    super()
  }
  override check(value: string): boolean {
    return value.length >= this.min
  }
}
const minTitle = new MinLength(3, 'title')
export const schemaTypes = [
  defineType({
    name: 'classDoc',
    type: 'document',
    fields: [
      defineField({
        name: 'title',
        type: 'string',
        validation: (rule) => rule.custom((v) => (typeof v === 'string' && !minTitle.check(v) ? 'too short' : true)),
      }),
    ],
  }),
]
`,
        'utf8',
      )
      const res = await buildValidationOnlyTarget({
        schemaEntry: entry,
        schemaRootDir: outDir,
        packageAnchorDir: PKG_DIR,
        outDir,
        strict: true,
      })
      expect(res.purityAudit.passed).toBe(true)
      const loaded = await import(res.outputPath!)
      const tooShort = await loaded.validate({
        document: {_id: 'd1', _type: 'classDoc', title: 'ab'},
        customValidation: true,
      })
      expect(tooShort.status).toBe('failed')
      const valid = await loaded.validate({
        document: {_id: 'd2', _type: 'classDoc', title: 'abcd'},
        customValidation: true,
      })
      expect(valid.status).toBe('passed')
    },
  )

  test(
    'studio target keeps stylesheets that share a basename as separate assets',
    {timeout: 30_000},
    async () => {
      const outDir = makeTempDir('outliner-css-')
      fs.mkdirSync(path.join(outDir, 'a'))
      fs.mkdirSync(path.join(outDir, 'b'))
      fs.writeFileSync(path.join(outDir, 'a/theme.css'), '.a { color: red; }\n', 'utf8')
      fs.writeFileSync(path.join(outDir, 'b/theme.css'), '.b { color: blue; }\n', 'utf8')
      const entry = path.join(outDir, 'cssSchema.ts')
      fs.writeFileSync(
        entry,
        `import './a/theme.css'
import './b/theme.css'
export const schemaTypes = [{name: 'cssDoc', type: 'document', fields: [{name: 'title', type: 'string'}]}]
`,
        'utf8',
      )
      const res = await buildStudioTarget({
        schemaEntry: entry,
        schemaRootDir: outDir,
        packageAnchorDir: PKG_DIR,
        outDir,
      })
      expect(res.cssAssets).toHaveLength(2)
      expect(new Set(res.cssAssets.map((asset) => asset.fileName)).size).toBe(2)
      const emitted = res.cssAssets.map((asset) =>
        fs.readFileSync(path.join(outDir, asset.fileName), 'utf8'),
      )
      expect(emitted.toSorted()).toEqual(['.a { color: red; }\n', '.b { color: blue; }\n'])
    },
  )

  test(
    'factory closure parameter lifting allows factory-built validation schemas to build cleanly when enabled',
    {timeout: 30_000},
    async () => {
      // Negative file without mutated closure, exercising lifted factory schema end-to-end
      const outDir = makeTempDir('outliner-lifted-')
      const liftedFixture = path.join(outDir, 'liftedSchema.ts')
      fs.writeFileSync(
        liftedFixture,
        `import {defineField, defineType} from 'sanity'
export function makeBoundedField(name: string, maxLen: number) {
  return defineField({
    name,
    type: 'string',
    validation: (rule) => rule.required().max(maxLen),
  })
}
export const schemaTypes = [
  defineType({
    name: 'liftedDoc',
    type: 'document',
    fields: [makeBoundedField('summary', 10)],
  }),
]
`,
        'utf8',
      )

      const res = await buildValidationOnlyTarget({
        schemaEntry: liftedFixture,
        schemaRootDir: outDir,
        packageAnchorDir: PKG_DIR,
        outDir,
        strict: true,
        outlinerOptions: {liftClosureParams: true},
      })

      expect(res.purityAudit.passed).toBe(true)
      expect(res.diagnostics.some((d) => d.code === 'LIFTED_CLOSURE_PARAM')).toBe(true)

      const loaded = await import(res.outputPath!)
      const tooLong = await loaded.validate({
        document: {_id: 'd1', _type: 'liftedDoc', summary: '0123456789abcdef'},
      })
      expect(tooLong.status).toBe('failed')
      expect(tooLong.markers[0].message).toContain('10')

      const valid = await loaded.validate({
        document: {_id: 'd2', _type: 'liftedDoc', summary: 'short ok'},
      })
      expect(valid.status).toBe('passed')
    },
  )
})
