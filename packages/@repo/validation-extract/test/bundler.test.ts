import * as fs from 'node:fs/promises'
import * as os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {describe, expect, it} from 'vitest'

import {
  analyzeValidationModule,
  buildValidationBundle,
  discoverValidationEntrypoints,
  ValidationBoundaryError,
} from '../src'

const STUDIO_FIXTURES_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  './fixtures/studio',
)

const UI_PACKAGE_ENTRY = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../@sanity/access-ui/src/index.ts',
)

describe('Mode 1 strict boundary discovery, enforcement & Rolldown bundling', () => {
  it('discovers *.validation.ts entrypoints deterministically and excludes UI schema files', async () => {
    const entries = await discoverValidationEntrypoints({rootDir: STUDIO_FIXTURES_DIR})
    expect(entries.map((e) => e.relativePath)).toEqual([
      'article.validation.ts',
      'author.validation.ts',
      'seoFields.validation.ts',
    ])
    expect(entries[0]?.namedExports).toEqual(['articleValidation'])
    expect(entries[1]?.namedExports).toEqual(['authorValidation'])
    expect(entries[2]?.namedExports).toEqual(['seoFieldsValidation'])
  })

  it('builds a pure self-contained single-file ESM bundle free of React, @sanity/ui, @sanity/icons, and CSS', async () => {
    const result = await buildValidationBundle({
      rootDir: STUDIO_FIXTURES_DIR,
      mode: 'self-contained',
      platform: 'neutral',
      forbiddenChunkPatterns: [
        'CUSTOM_HEADLINE_INPUT_UI_MARKER',
        'custom-headline-input',
        'DocumentTextIcon',
        'SearchIcon',
        'UserIcon',
      ],
    })

    expect(result.purity.clean).toBe(true)
    expect(result.purity.bannedModuleIds).toEqual([])
    expect(result.purity.bannedExternalSpecifiers).toEqual([])
    expect(result.purity.cssOrAssetModules).toEqual([])
    expect(result.purity.forbiddenPatternMatches).toEqual([])
    expect(result.purity.externalSpecifiers).toEqual([])

    expect(result.sizes.chunkCount).toBe(1)
    expect(result.sizes.userModuleCount).toBe(4) // 3 *.validation.ts + shared/validators.ts
    expect(result.sizes.rawBytes).toBeGreaterThan(10_000)
    expect(result.sizes.minifiedBytes).toBeGreaterThan(10_000)
    expect(result.sizes.gzipBytes).toBeGreaterThan(3_000)
    expect(result.code).toContain('articleValidation')
    expect(result.minifiedCode).not.toContain('CUSTOM_HEADLINE_INPUT_UI_MARKER')
  })

  it('builds a tiny rules-only bundle externalizing @sanity/* runtime packages', async () => {
    const result = await buildValidationBundle({
      rootDir: STUDIO_FIXTURES_DIR,
      mode: 'rules-only',
      platform: 'neutral',
      forbiddenChunkPatterns: ['CUSTOM_HEADLINE_INPUT_UI_MARKER'],
    })

    expect(result.purity.clean).toBe(true)
    expect(result.purity.bannedExternalSpecifiers).toEqual([])
    expect(result.sizes.chunkCount).toBe(1)
    expect(result.sizes.userModuleCount).toBe(4)
    expect(result.sizes.minifiedBytes).toBeLessThan(15_000)
    expect(result.sizes.gzipBytes).toBeLessThan(6_000)
  })

  it('allows type-only imports from `sanity` / `react` and shadowed `document` parameters', () => {
    const source = [
      `import type {Rule, SanityDocument} from 'sanity'`,
      `import type {ReactNode} from 'react'`,
      `import {defineValidationModule} from '@repo/validation-extract/runtime'`,
      `export const mod = defineValidationModule({`,
      `  type: 'post',`,
      `  fields: {`,
      `    slug: (rule: Rule) => rule.custom((_v, {document}: {document?: SanityDocument}) => Boolean(document?._id)),`,
      `  },`,
      `})`,
    ].join('\n')

    expect(analyzeValidationModule('post.validation.ts', source)).toEqual([])
  })

  it('treats destructuring assignment targets as references', () => {
    for (const source of [
      `export const v = (ctx) => { ({document} = ctx); return 1 }`,
      `export const v = (ctx) => { [window] = ctx; return 1 }`,
      `export const v = (xs) => { for ({document} of xs) {} return 1 }`,
      `export const v = (xs) => { for (window of xs) {} return 1 }`,
    ]) {
      const violations = analyzeValidationModule('bad.validation.ts', source)
      expect(
        violations.some((v) => v.kind === 'browser-global'),
        source,
      ).toBe(true)
    }
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `export const v = (document, ctx) => { ({document} = ctx); return document }`,
      ),
    ).toEqual([])
  })

  it('scopes switch case declarations and hoists nested var declarations', () => {
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `export const v = (k) => { switch (k) { case 1: { return 1 } case 2: const document = 1; return document } return 0 }`,
      ),
    ).toEqual([])
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `export const v = (ctx) => { const a = document; if (ctx) { var document = ctx } return a }`,
      ),
    ).toEqual([])
  })

  it('scopes class static blocks and namespace bodies like function bodies', () => {
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `export class C { static { const document = 1; var window = document; } }`,
      ),
    ).toEqual([])
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `export namespace N { const document = 1; export var window = document }`,
      ),
    ).toEqual([])

    for (const source of [
      `export namespace N { export var document = 1 } export const t = () => document.title`,
      `export class C { static { var window = 1 } } export const o = () => window.origin`,
    ]) {
      const violations = analyzeValidationModule('bad.validation.ts', source)
      expect(
        violations.some((v) => v.kind === 'browser-global'),
        source,
      ).toBe(true)
    }
  })

  it('keeps parameter defaults, ambient declarations and class names in the right scope', () => {
    for (const source of [
      `export const f = (a = document.title) => { const document = 1; return a + document }`,
      `declare const window: unknown; export const o = () => window.origin`,
    ]) {
      const violations = analyzeValidationModule('bad.validation.ts', source)
      expect(
        violations.some((v) => v.kind === 'browser-global'),
        source,
      ).toBe(true)
    }

    for (const source of [
      `export const C = class document { static make() { return new document() } }`,
      `export class K { accessor document = 1; accessor window = 2 }`,
      `export * as window from './mod.js'`,
      `namespace Helpers { export const value = 1 } import document = Helpers.value; export const v = document`,
    ]) {
      expect(analyzeValidationModule('ok.validation.ts', source), source).toEqual([])
    }
  })

  it('inspects runtime TypeScript constructs', () => {
    for (const source of [
      `export enum E { A = window.length }`,
      `export namespace N { export const x = document.title }`,
      `export class C { constructor(private readonly x = window.name) {} }`,
      `export const f = (ctx) => ctx.currentUser`,
    ]) {
      expect(analyzeValidationModule('bad.validation.ts', source).length, source).toBeGreaterThan(0)
    }
    expect(
      analyzeValidationModule(
        'ok.validation.ts',
        `declare const window: unknown; export enum E { window = 1 } export class C { constructor(private readonly window: number) {} }`,
      ),
    ).toEqual([])
  })

  it('handles quoted currentUser keys, enum member references and qualified import aliases', () => {
    const quoted = analyzeValidationModule(
      'bad.validation.ts',
      `export const f = (ctx) => { const {'currentUser': user} = ctx; return user }`,
    )
    expect(quoted.some((v) => v.kind === 'current-user')).toBe(true)

    const alias = analyzeValidationModule(
      'bad.validation.ts',
      `import alias = window.document; export const a = alias`,
    )
    expect(alias.filter((v) => v.kind === 'browser-global')).toHaveLength(1)

    expect(
      analyzeValidationModule('ok.validation.ts', `export enum E { document = 1, A = document }`),
    ).toEqual([])
  })

  it('flags exported browser globals but not renamed or re-exported names', () => {
    const flagged = analyzeValidationModule('bad.validation.ts', `export {window}`)
    expect(flagged.filter((v) => v.kind === 'browser-global')).toHaveLength(1)

    expect(
      analyzeValidationModule('ok.validation.ts', `const w = 1; export {w as window}`),
    ).toEqual([])
  })

  it('flags browser globals used as computed destructuring keys', () => {
    const source = `export const v = (ctx) => { const {[window.name]: x} = ctx; return x }`
    const violations = analyzeValidationModule('bad.validation.ts', source)
    expect(violations.some((v) => v.kind === 'browser-global')).toBe(true)
  })

  it('rejects UI imports, Studio value imports, CSS imports, browser globals, `currentUser`, and transitive helper violations at build time', async () => {
    const cases = [
      {
        name: 'react runtime import',
        files: {
          'bad.validation.ts': `import {useState} from 'react'; export const x = useState;`,
        },
        expectedKind: 'ui-import',
      },
      {
        name: '@sanity/ui import',
        files: {
          'bad.validation.ts': `import {Button} from '@sanity/ui'; export const x = Button;`,
        },
        expectedKind: 'ui-import',
      },
      {
        name: 'sanity root value import',
        files: {
          'bad.validation.ts': `import {defineField} from 'sanity'; export const x = defineField;`,
        },
        expectedKind: 'studio-import',
      },
      {
        name: 'css stylesheet import',
        files: {
          'style.css': `.x { color: red; }`,
          'bad.validation.ts': `import './style.css'; export const x = 1;`,
        },
        expectedKind: 'asset-import',
      },
      {
        name: 'tsx component import',
        files: {
          'Input.tsx': `export const Input = () => <div />`,
          'bad.validation.ts': `import {Input} from './Input.tsx'; export const x = Input;`,
        },
        expectedKind: 'jsx-syntax',
      },
      {
        name: 'dynamic import of @sanity/icons',
        files: {
          'bad.validation.ts': `export const load = () => import('@sanity/icons');`,
        },
        expectedKind: 'ui-import',
      },
      {
        name: 'context.currentUser member access',
        files: {
          'bad.validation.ts': `export const v = (Rule) => Rule.custom((_v, ctx) => Boolean(ctx.currentUser));`,
        },
        expectedKind: 'current-user',
      },
      {
        name: '{currentUser} destructuring',
        files: {
          'bad.validation.ts': `export const v = (Rule) => Rule.custom((_v, {currentUser}) => Boolean(currentUser));`,
        },
        expectedKind: 'current-user',
      },
      {
        name: 'browser global window / localStorage access',
        files: {
          'bad.validation.ts': `export const v = () => Boolean(window.location && localStorage.getItem('x'));`,
        },
        expectedKind: 'browser-global',
      },
      {
        name: 'transitive helper importing @sanity/ui and calling document.cookie',
        files: {
          'helper.ts': `import {Card} from '@sanity/ui'; export const h = () => Card && document.cookie;`,
          'bad.validation.ts': `import {h} from './helper'; export const v = h;`,
        },
        expectedKind: 'ui-import',
      },
      {
        name: 'relative import into an untrusted monorepo UI package',
        files: {
          'bad.validation.ts': `import * as ui from ${JSON.stringify(UI_PACKAGE_ENTRY)}; export const x = ui;`,
        },
        expectedKind: 'jsx-syntax',
      },
    ]

    for (const testCase of cases) {
      const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanity-val-neg-'))
      try {
        for (const [relPath, contents] of Object.entries(testCase.files)) {
          await fs.writeFile(path.join(tmpDir, relPath), contents, 'utf8')
        }

        let caught: unknown
        try {
          await buildValidationBundle({rootDir: tmpDir, mode: 'self-contained'})
        } catch (err) {
          caught = err
        }

        expect(caught, `Case "${testCase.name}" should fail`).toBeInstanceOf(
          ValidationBoundaryError,
        )
        const boundaryErr = caught as ValidationBoundaryError
        expect(boundaryErr.violations.some((v) => v.kind === testCase.expectedKind)).toBe(true)
      } finally {
        await fs.rm(tmpDir, {recursive: true, force: true})
      }
    }
  })

  it('rejects .validation.tsx files and export-less *.validation.ts files during discovery', async () => {
    const jsxDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanity-val-jsx-'))
    const emptyDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanity-val-empty-'))
    try {
      await fs.writeFile(path.join(jsxDir, 'article.validation.tsx'), `export const a = <div />;`)
      await expect(discoverValidationEntrypoints({rootDir: jsxDir})).rejects.toThrow(
        /JSX\/TSX extensions/,
      )

      await fs.writeFile(path.join(emptyDir, 'article.validation.ts'), `const x = 1;`)
      await expect(discoverValidationEntrypoints({rootDir: emptyDir})).rejects.toThrow(
        /no runtime exports/,
      )
    } finally {
      await fs.rm(jsxDir, {recursive: true, force: true})
      await fs.rm(emptyDir, {recursive: true, force: true})
    }
  })
})
