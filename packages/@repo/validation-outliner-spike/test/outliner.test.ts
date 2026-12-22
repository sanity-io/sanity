import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {parseSync} from 'oxc-parser'
import {describe, expect, test} from 'vitest'

import {outlineModule} from '../src/outliner/outlineModule'
import {analyzeModuleScope} from '../src/outliner/scope'
import {stripTypesFromSlice} from '../src/outliner/stripTypes'
import {createOutlinerDiskOptions} from '../src/rolldown/plugin'

const FIXTURES_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures')
const BLOG_SCHEMA_DIR = path.join(FIXTURES_DIR, 'blog-studio/schema')
const NEGATIVE_DIR = path.join(FIXTURES_DIR, 'negative-schemas')

function readFixture(absPath: string): string {
  return fs.readFileSync(absPath, 'utf8')
}

describe('Oxc validation outliner', () => {
  const diskOpts = createOutlinerDiskOptions()

  test('outlines all validation and slug.options.isUnique sites from article.tsx with pure dependency slicing', () => {
    const filePath = path.join(BLOG_SCHEMA_DIR, 'types/article.tsx')
    const result = outlineModule(filePath, readFixture(filePath), diskOpts)

    expect(result.changed).toBe(true)
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
    expect(result.skippedSites).toEqual([])

    const hints = result.sites.map((s) => s.fieldPathHint)
    expect(hints).toEqual([
      'article.title.validation',
      'article.slug.options.isUnique',
      'article.slug.validation',
      'article.lowestTemperature.validation',
      'article.highestTemperature.validation',
      'article.editorialCode.validation',
      'article.featuredRank.validation',
      'article.author.validation',
      'article.categories.validation',
      'article.body.block.link.href.validation',
      'article.body.block.validation',
      'article.body.validation',
    ])

    // Outlined chunk keeps ONLY transitive pure imports & pure module declarations
    const chunk = result.chunkCode ?? ''
    expect(chunk).toContain('from "@portabletext/toolkit"')
    expect(chunk).toContain('from "../helpers/pureValidationHelpers"')
    expect(chunk).toContain('const MAX_TITLE_LEN = 120;')
    expect(chunk).toContain('const MIN_BODY_WORDS = 3;')
    expect(chunk).toContain('export const __sanity_val_0 =')
    expect(chunk).toContain('export const __sanity_val_1 = async function(slug, context)')
    expect(chunk).toContain('export const __sanity_val_6 = function(rule)')

    // Outlined chunk must NOT contain UI, CSS, React, icons, or unused Studio constants
    expect(chunk).not.toContain('STUDIO_BADGE_TONE')
    expect(chunk).not.toContain('@sanity/ui')
    expect(chunk).not.toContain('@sanity/icons')
    expect(chunk).not.toContain('article.css')
    expect(chunk).not.toContain('ArticleTitleInput')
    expect(chunk).not.toContain('ArticleBadgePreview')
    expect(chunk).not.toContain('InlineStudioTag')
    expect(chunk).not.toContain("from 'sanity'")
    expect(chunk).not.toContain('React')

    // Studio target preserves full Studio UX & rewrites callsites
    expect(result.studioCode).toContain(
      'import { __sanity_val_0, __sanity_val_1, __sanity_val_2, __sanity_val_3, __sanity_val_4, __sanity_val_5, __sanity_val_6, __sanity_val_7, __sanity_val_8, __sanity_val_9, __sanity_val_10, __sanity_val_11 } from "./article.tsx?sanity-validation-chunk";',
    )
    expect(result.studioCode).toContain('validation: __sanity_val_0')
    expect(result.studioCode).toContain('isUnique: __sanity_val_1')
    expect(result.studioCode).toContain('validation: __sanity_val_6')
    expect(result.studioCode).toContain('ArticleTitleInput')
    expect(result.studioCode).toContain('ArticleBadgePreview')
    expect(result.studioCode).toContain('export function InlineStudioTag')

    // Validation-only projection strips all UI/React/CSS/sanity/preview/components/icon
    expect(result.validationOnlyCode).toContain('from "./article.tsx?sanity-validation-chunk"')
    expect(result.validationOnlyCode).toContain('validation: __sanity_val_0')
    expect(result.validationOnlyCode).toContain('isUnique: __sanity_val_1')
    expect(result.validationOnlyCode).toContain('hidden: true')
    expect(result.validationOnlyCode).not.toContain('@sanity/ui')
    expect(result.validationOnlyCode).not.toContain('@sanity/icons')
    expect(result.validationOnlyCode).not.toContain('article.css')
    expect(result.validationOnlyCode).not.toContain('ArticleTitleInput')
    expect(result.validationOnlyCode).not.toContain('ArticleBadgePreview')
    expect(result.validationOnlyCode).not.toContain('InlineStudioTag')
    expect(result.validationOnlyCode).not.toContain('defineType')
    expect(result.validationOnlyCode).not.toContain('defineField')
    expect(result.validationOnlyCode).not.toContain('@portabletext/toolkit')
  })

  test('slices module-level validator helper functions referenced by identifier (author.tsx)', () => {
    const filePath = path.join(BLOG_SCHEMA_DIR, 'types/author.tsx')
    const result = outlineModule(filePath, readFixture(filePath), diskOpts)

    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
    expect(result.sites.map((s) => s.fieldPathHint)).toEqual([
      'author.name.validation',
      'author.handle.validation',
      'author.email.validation',
      'author.role.validation',
    ])
    expect(result.slicedDeclarations).toContain('validateAuthorHandle')
    expect(result.chunkCode).toContain('function validateAuthorHandle(rule)')
    expect(result.chunkCode).toContain('export const __sanity_val_1 = validateAuthorHandle;')
    expect(result.validationOnlyCode).not.toContain('validateAuthorHandle')
    expect(result.validationOnlyCode).not.toContain('ArticleTitleInput')
    expect(result.validationOnlyCode).not.toContain('UserIcon')
  })

  test('strips complex TypeScript syntax cleanly when emitting JS validation chunks', async () => {
    const source = `
      interface Ctx { user?: { id: string } }
      type Val = string | undefined
      const helper = <T,>(x: T, fallback?: string): T | string => (x! as T) ?? (fallback satisfies string | undefined) ?? '';
      export const sample = {
        name: 'code',
        type: 'string',
        validation: (rule: any, ctx?: Ctx): unknown => rule.custom((val: Val) => helper<Val>(val, 'ok')),
      }
    `
    const analysis = analyzeModuleScope('sample.ts', source)
    const stripped = stripTypesFromSlice(analysis.program, source, 0, source.length)
    expect(stripped).not.toContain('interface Ctx')
    expect(stripped).not.toContain('type Val')
    expect(stripped).not.toContain('<T,>')
    expect(stripped).not.toContain('as T')
    expect(stripped).not.toContain('satisfies')
    expect(stripped).not.toContain('?:')
    expect(stripped).not.toContain(': unknown')
    const parsedJs = parseSync('sample.js', stripped, {lang: 'js'})
    expect(parsedJs.errors).toEqual([])
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-strip-'))
    try {
      const mjsPath = path.join(tmpDir, 'sample.mjs')
      fs.writeFileSync(mjsPath, stripped, 'utf8')
      const imported = await import(mjsPath)
      expect(imported.sample.name).toBe('code')
    } finally {
      fs.rmSync(tmpDir, {recursive: true, force: true})
    }
  })

  test('flags impure React hook & JSX closure captures as non-extractable', () => {
    const filePath = path.join(NEGATIVE_DIR, 'impureReactCapture.tsx')
    const result = outlineModule(filePath, readFixture(filePath), diskOpts)

    expect(result.sites).toEqual([])
    expect(result.skippedSites).toHaveLength(2)
    expect(result.diagnostics.map((d) => d.code)).toEqual([
      'IMPURE_CLOSURE_CAPTURE',
      'IMPURE_MODULE_INITIALIZER',
    ])
    expect(result.diagnostics[0].bindingName).toBe('minLen')
    expect(result.diagnostics[1].bindingName).toBe('uiLabel')

    // Even with liftClosureParams enabled, React hook closures must NOT be lifted
    const liftedAttempt = outlineModule(filePath, readFixture(filePath), {
      ...diskOpts,
      liftClosureParams: true,
    })
    expect(liftedAttempt.sites).toEqual([])
    expect(liftedAttempt.diagnostics.some((d) => d.code === 'LIFTED_CLOSURE_PARAM')).toBe(false)
  })

  test('flags DOM globals (window, document, localStorage) inside validation callbacks', () => {
    const filePath = path.join(NEGATIVE_DIR, 'impureWindowAccess.ts')
    const result = outlineModule(filePath, readFixture(filePath), diskOpts)

    expect(result.sites).toEqual([])
    expect(result.skippedSites).toHaveLength(1)
    const bindings = result.diagnostics.map((d) => d.bindingName)
    expect(bindings).toEqual(['window', 'document', 'localStorage'])
    expect(result.diagnostics.every((d) => d.code === 'DOM_GLOBAL_ACCESS')).toBe(true)
  })

  test('flags both captured Studio currentUser bindings and context.currentUser', () => {
    const filePath = path.join(NEGATIVE_DIR, 'impureCurrentUser.tsx')
    const strictRes = outlineModule(filePath, readFixture(filePath), diskOpts)

    const errorDiags = strictRes.diagnostics.filter((d) => d.severity === 'error')
    expect(errorDiags).toHaveLength(3)
    expect(errorDiags.map((d) => d.code)).toEqual([
      'IMPURE_CURRENT_USER_BINDING',
      'IMPURE_CURRENT_USER_BINDING',
      'CONTEXT_CURRENT_USER_ACCESS',
    ])
    expect(errorDiags.map((d) => d.bindingName)).toEqual([
      'currentUser',
      'activeEditor',
      'context.currentUser',
    ])
    expect(errorDiags[2].message).toContain('impureCurrentUserDoc.contextScopedNote.validation')
    expect(strictRes.sites).toEqual([])
    expect(strictRes.skippedSites.map((s) => s.fieldPathHint)).toEqual([
      'impureCurrentUserDoc.adminOnlyNote.validation',
      'impureCurrentUserDoc.studioSessionNote.validation',
      'impureCurrentUserDoc.contextScopedNote.validation',
    ])
    expect(strictRes.chunkCode).toBeNull()
    expect(strictRes.validationOnlyCode).not.toContain('currentUser')
    expect(strictRes.studioCode).toContain('context?.currentUser')
  })

  test('flags factory local variable captures by default and demonstrates parameter lifting when enabled', () => {
    const filePath = path.join(NEGATIVE_DIR, 'factoryLocalCapture.ts')

    // Default strict mode flags both factory captures
    const strictRes = outlineModule(filePath, readFixture(filePath), diskOpts)
    expect(strictRes.sites).toEqual([])
    expect(strictRes.diagnostics.map((d) => d.code)).toEqual([
      'LOCAL_CLOSURE_CAPTURE',
      'IMPURE_CLOSURE_CAPTURE',
    ])
    expect(strictRes.diagnostics[0].bindingName).toBe('maxLen')
    expect(strictRes.diagnostics[0].enclosingScope).toBe('makeBoundedField')
    expect(strictRes.diagnostics[1].bindingName).toBe('limit')

    // With liftClosureParams: true, immutable factory primitive `maxLen` is curried & lifted,
    // while mutated `let limit` remains hard-flagged!
    const liftedRes = outlineModule(filePath, readFixture(filePath), {
      ...diskOpts,
      liftClosureParams: true,
    })
    expect(liftedRes.sites).toHaveLength(1)
    expect(liftedRes.sites[0].liftedParams).toEqual(['maxLen'])
    expect(liftedRes.chunkCode).toContain(
      'export const __sanity_val_0 = (maxLen) => (rule) => rule.required().max(maxLen);',
    )
    expect(liftedRes.studioCode).toContain('validation: __sanity_val_0(maxLen)')
    expect(liftedRes.skippedSites).toHaveLength(1)
    expect(liftedRes.diagnostics.find((d) => d.bindingName === 'limit')?.code).toBe(
      'IMPURE_CLOSURE_CAPTURE',
    )
  })

  test('flags UI package imports (@portabletext/react) and transitive UI module imports', () => {
    const filePath = path.join(NEGATIVE_DIR, 'transitiveUiImport.tsx')
    const result = outlineModule(filePath, readFixture(filePath), diskOpts)

    expect(result.sites).toEqual([])
    expect(result.diagnostics.map((d) => d.code)).toEqual([
      'UI_IMPORT_CAPTURE',
      'TRANSITIVE_UNSAFE_IMPORT',
    ])
    expect(result.diagnostics[0].suggestion).toContain('@portabletext/toolkit')
    expect(result.diagnostics[1].bindingName).toBe('ArticleTitleInput')
  })

  test('outlines array-of-callback validation syntax (validation: [fn1, fn2])', () => {
    const source = `
      const PREFIX = 'ED-'
      export const item = {
        name: 'code',
        type: 'string',
        validation: [
          (rule: any) => rule.required(),
          (rule: any) => rule.custom((v: unknown) => typeof v === 'string' && v.startsWith(PREFIX) ? true : 'bad prefix'),
        ],
      }
    `
    const res = outlineModule('array-validation.ts', source, diskOpts)
    expect(res.diagnostics).toEqual([])
    expect(res.sites.map((s) => s.fieldPathHint)).toEqual([
      'code.validation[0]',
      'code.validation[1]',
    ])
    expect(res.studioCode).toMatch(/validation:\s*\[\s*__sanity_val_0,\s*__sanity_val_1,?\s*\]/)
    expect(res.chunkCode).toContain("const PREFIX = 'ED-'")
    expect(res.chunkCode).toContain('export const __sanity_val_0 =')
    expect(res.chunkCode).toContain('export const __sanity_val_1 =')
  })

  test('treats params and locals of module-level arrow helpers as local, not as captures', () => {
    const source = `
      const isShort = (value: string) => {
        const trimmed = value.trim()
        return trimmed.length < 3
      }
      const hasDigit = function (input: string) {
        const digits = input.match(/\\d/)
        return digits !== null
      }
      export const item = {
        name: 'code',
        type: 'string',
        validation: (rule: any) =>
          rule.custom((v: string) => (isShort(v) ? 'too short' : hasDigit(v) ? true : 'needs digit')),
      }
    `
    const res = outlineModule('arrow-helpers.ts', source, diskOpts)
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
    expect(res.chunkCode).toContain('const isShort =')
    expect(res.chunkCode).toContain('const hasDigit =')
  })

  describe('transitive re-exports through relative modules', () => {
    function withTempModules(files: Record<string, string>, run: (dir: string) => void): void {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-reexport-'))
      try {
        for (const [name, content] of Object.entries(files)) {
          fs.writeFileSync(path.join(dir, name), content, 'utf8')
        }
        run(dir)
      } finally {
        fs.rmSync(dir, {recursive: true, force: true})
      }
    }

    const uiModule = `export const label = () => <b>label</b>\n`
    const schemaSource = (specifier: string, importedName = 'label') => `
      import {${importedName}} from '${specifier}'
      export const item = {
        name: 'code',
        type: 'string',
        validation: (rule: any) => rule.custom((v: unknown) => (v ? true : String(${importedName.split(' as ').pop()}))),
      }
    `

    test.each([
      ['named re-export', `export {label} from './ui'\n`],
      ['renamed re-export', `export {label as shown} from './ui'\nexport const label = 1\n`],
      ['star re-export', `export * from './ui'\n`],
      ['local alias export', `import {label as inner} from './ui'\nexport {inner as label}\n`],
    ])('flags a UI module reached through a %s', (name, barrel) => {
      withTempModules({'ui.tsx': uiModule, 'barrel.ts': barrel}, (dir) => {
        const importedName = name === 'renamed re-export' ? 'shown' : 'label'
        const file = path.join(dir, 'schema.ts')
        const source = schemaSource('./barrel', importedName)
        fs.writeFileSync(file, source, 'utf8')
        const res = outlineModule(file, source, diskOpts)
        expect(res.sites).toEqual([])
        expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
      })
    })

    test('flags a default export that aliases a local binding with JSX', () => {
      withTempModules(
        {'ui.tsx': `const Label = () => <b>label</b>\nexport default Label\n`},
        (dir) => {
          const file = path.join(dir, 'schema.ts')
          const source = `
            import Label from './ui'
            export const item = {
              name: 'code',
              type: 'string',
              validation: (rule: any) => rule.custom(() => (Label ? true : 'x')),
            }
          `
          fs.writeFileSync(file, source, 'utf8')
          const res = outlineModule(file, source, diskOpts)
          expect(res.sites).toEqual([])
          expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
        },
      )
    })

    test('keeps a pure module reached through a re-export', () => {
      withTempModules(
        {
          'pure.ts': `export const label = (v: string) => v.trim()\n`,
          'barrel.ts': `export * from './pure'\n`,
        },
        (dir) => {
          const file = path.join(dir, 'schema.ts')
          const source = schemaSource('./barrel')
          fs.writeFileSync(file, source, 'utf8')
          const res = outlineModule(file, source, diskOpts)
          expect(res.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
          expect(res.sites).toHaveLength(1)
        },
      )
    })
  })

  test('flags browser globals read through string-literal computed access on globalThis', () => {
    const source = `
      export const item = {
        name: 'code',
        type: 'string',
        validation: (rule: any) =>
          rule.custom((v: unknown) => (globalThis['window'] && v ? true : 'no window')),
      }
    `
    const res = outlineModule('computed-global.ts', source, diskOpts)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['DOM_GLOBAL_ACCESS'])
    expect(res.diagnostics[0].bindingName).toBe('globalThis.window')
  })

  test('does not lift factory locals initialised from browser globals or UI imports', () => {
    const source = `
      import {Card} from '@sanity/ui'
      export function makeField(name: string) {
        const origin = window.location.origin
        return {
          name,
          type: 'string',
          validation: (rule: any) => rule.custom((v: unknown) => (v === origin ? true : 'bad')),
        }
      }
      export function makeUiField(name: string) {
        const wrapper = Card
        return {
          name,
          type: 'string',
          validation: (rule: any) => rule.custom((v: unknown) => (v === wrapper ? true : 'bad')),
        }
      }
    `
    const res = outlineModule('lift-impure.ts', source, {...diskOpts, liftClosureParams: true})
    expect(res.sites).toEqual([])
    expect(res.diagnostics.some((d) => d.code === 'LIFTED_CLOSURE_PARAM')).toBe(false)
    expect(res.diagnostics.filter((d) => d.severity === 'error')).toHaveLength(2)
  })

  describe('liftable factory locals', () => {
    const liftOpts = {...diskOpts, liftClosureParams: true}
    const factory = (setup: string, capture: string) => `
      export function makeField(name: string${setup.startsWith('PARAMS:') ? `, ${setup.slice(7)}` : ''}) {
        ${setup.startsWith('PARAMS:') ? '' : setup}
        return {
          name,
          type: 'string',
          validation: (rule: any) => rule.custom((v: unknown) => (v === ${capture} ? true : 'bad')),
        }
      }
    `

    test.each([
      ['for-of', 'let limit = 3\nfor (limit of [1, 2]) {}'],
      ['for-in', `let limit = 'a'\nfor (limit in {b: 1}) {}`],
      ['destructuring for-of', 'let limit = 3\nfor ([limit] of [[1], [2]]) {}'],
    ])('does not lift a local reassigned by a %s loop', (_name, setup) => {
      const res = outlineModule('loop-mutation.ts', factory(setup, 'limit'), liftOpts)
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test('still lifts a local that a loop only declares its own binding for', () => {
      const res = outlineModule(
        'loop-declaration.ts',
        factory('const limit = 3\nfor (const item of [1, 2]) {\n  void item\n}', 'limit'),
        liftOpts,
      )
      expect(res.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(res.sites).toHaveLength(1)
    })

    test('scopes lexical declarations of a switch statement to the switch', () => {
      const source = `
        export function makeField(name: string, mode: string) {
          switch (mode) {
            case 'a': {
              break
            }
            default:
              break
          }
          const label = 'outer'
          return {
            name,
            type: 'string',
            validation: (rule: any) =>
              rule.custom((v: unknown) => {
                switch (v) {
                  case 1:
                    const label = 'inner'
                    return label
                  default:
                    return 'none'
                }
              }),
          }
        }
      `
      const res = outlineModule('switch-scope.ts', source, liftOpts)
      expect(res.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
      expect(res.sites).toHaveLength(1)
      expect(res.sites[0].liftedParams).toEqual([])
    })

    test('does not lift an impure parameter default', () => {
      const res = outlineModule(
        'param-default.ts',
        factory('PARAMS:origin = window.location.origin', 'origin'),
        liftOpts,
      )
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test('does not lift a destructured parameter with an impure default', () => {
      const res = outlineModule(
        'destructured-default.ts',
        factory('PARAMS:{origin = window.location.origin}: {origin?: string} = {}', 'origin'),
        liftOpts,
      )
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test.each([
      ['function declaration', 'function pick() {\n  return window.location.origin\n}'],
      ['class declaration', 'class Pick {\n  value = document.title\n}'],
      ['destructuring default', 'const {pick = window.location.origin} = {} as {pick?: string}'],
    ])('does not lift a local %s that reads browser globals', (_name, setup) => {
      const capture = setup.startsWith('function')
        ? 'pick'
        : setup.startsWith('class')
          ? 'Pick'
          : 'pick'
      const res = outlineModule('impure-local.ts', factory(setup, capture), liftOpts)
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test.each([
      ['a local function', 'const pick = () => window.location.origin\nconst alias = pick'],
      ['a chain of aliases', 'const a = document.title\nconst b = a\nconst alias = b'],
      ['a derived value', 'const pick = () => navigator.language\nconst alias = [pick()]'],
      [
        'a parameter default',
        'function read(v = window.name) {\n  return v\n}\nconst alias = read',
      ],
    ])('does not lift an alias of %s that reads browser globals', (_name, setup) => {
      const res = outlineModule('impure-alias.ts', factory(setup, 'alias'), liftOpts)
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
      expect(res.diagnostics[0].bindingName).toBe('alias')
    })

    test('does not lift an alias of a module helper that reads browser globals', () => {
      const source = `
        const readOrigin = () => window.location.origin
        ${factory('const alias = readOrigin', 'alias')}
      `
      const res = outlineModule('module-alias.ts', source, liftOpts)
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test('does not lift an alias of an impure relative import', () => {
      const files: Record<string, string> = {
        '/virtual/dom.ts': 'export const readOrigin = () => window.location.origin\n',
      }
      const source = `import {readOrigin} from './dom'\n${factory('const alias = readOrigin', 'alias')}`
      const res = outlineModule('/virtual/schema.ts', source, {
        liftClosureParams: true,
        readFile: (file) => files[file],
      })
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
    })

    test('still lifts pure aliases, including recursive helpers', () => {
      const setup = `const base = 3
        function depth(n: number): number {
          return n > base ? n : depth(n + 1)
        }
        const alias = depth`
      const res = outlineModule('pure-alias.ts', factory(setup, 'alias'), liftOpts)
      expect(res.diagnostics.map((d) => d.code)).toEqual(['LIFTED_CLOSURE_PARAM'])
      expect(res.sites[0].liftedParams).toEqual(['alias'])
    })
  })

  describe('globalThis access', () => {
    const inCallback = (body: string, moduleCode = '') => `
      ${moduleCode}
      export const item = {
        name: 'code',
        type: 'string',
        validation: (rule: any) =>
          rule.custom((v: unknown) => {
            ${body}
          }),
      }
    `

    test.each([
      ['destructuring', `const {window} = globalThis\nreturn window ? true : 'x'`],
      ['renamed destructuring', `const {document: doc} = globalThis\nreturn doc ? true : 'x'`],
      ['string-key destructuring', `const {['window']: w} = globalThis\nreturn w ? true : 'x'`],
      ['cast destructuring', `const {window: w} = globalThis as any\nreturn w ? true : 'x'`],
      ['assignment destructuring', `let w\n;({window: w} = globalThis)\nreturn w ? true : 'x'`],
      [
        'parameter-default destructuring',
        `return (({window: w} = globalThis) => (w ? true : 'x'))()`,
      ],
      ['a cast member read', `return (globalThis as any).window ? true : 'x'`],
      ['a member read through itself', `return globalThis.globalThis.window ? true : 'x'`],
      ['an alias', `const g = globalThis\nreturn g.window ? true : 'x'`],
      ['a rest element', `const {fetch: f, ...rest} = globalThis\nreturn rest ? true : 'x'`],
      ['a dynamic key', `return (globalThis as any)[String(v)] ? true : 'x'`],
      ['an argument', `return Reflect.get(globalThis, 'window') ? true : 'x'`],
    ])('flags %s', (_name, body) => {
      const res = outlineModule('global-this.ts', inCallback(body), diskOpts)
      expect(res.sites).toEqual([])
      expect(new Set(res.diagnostics.map((d) => d.code))).toEqual(new Set(['DOM_GLOBAL_ACCESS']))
    })

    test('flags a module binding destructured from globalThis', () => {
      const res = outlineModule(
        'global-this-module.ts',
        inCallback(`return doc ? true : 'x'`, 'const {document: doc} = globalThis'),
        diskOpts,
      )
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_MODULE_INITIALIZER'])
    })

    test.each([
      ['a member read', `return globalThis.structuredClone ? true : 'x'`],
      ['a cast member read', `return (globalThis as any).structuredClone ? true : 'x'`],
      ['destructuring', `const {structuredClone: clone} = globalThis\nreturn clone ? true : 'x'`],
      ['a shadowed name', `const globalThis = {window: 1}\nreturn globalThis.window ? true : 'x'`],
    ])('keeps %s of a runtime-neutral global', (_name, body) => {
      const res = outlineModule('global-this-safe.ts', inCallback(body), diskOpts)
      expect(res.diagnostics).toEqual([])
      expect(res.sites).toHaveLength(1)
    })
  })

  describe('cross-module inspection', () => {
    function withTempModules(files: Record<string, string>, run: (dir: string) => void): void {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-cross-'))
      try {
        for (const [name, content] of Object.entries(files)) {
          fs.writeFileSync(path.join(dir, name), content, 'utf8')
        }
        run(dir)
      } finally {
        fs.rmSync(dir, {recursive: true, force: true})
      }
    }

    const schemaSource = (importLine: string, used: string) => `
      ${importLine}
      export const item = {
        name: 'code',
        type: 'string',
        validation: (rule: any) => rule.custom((v: unknown) => (v ? true : String(${used}))),
      }
    `

    function diskReader(filePath: string): string | undefined {
      try {
        return fs.readFileSync(filePath, 'utf8')
      } catch {
        return undefined
      }
    }

    test('follows relative side-effect imports into the module they run', () => {
      withTempModules(
        {
          'setup.ts': `import './theme.css'\nexport const marker = 1\n`,
          'theme.css': `.a {}\n`,
          'dep.ts': `import './setup'\nexport const label = (v: string) => v.trim()\n`,
        },
        (dir) => {
          const file = path.join(dir, 'schema.ts')
          const source = schemaSource(`import {label} from './dep'`, 'label')
          fs.writeFileSync(file, source, 'utf8')
          const res = outlineModule(file, source, diskOpts)
          expect(res.sites).toEqual([])
          expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
        },
      )
    })

    test('inspects top-level code of a relative side-effect import', () => {
      withTempModules(
        {
          'setup.ts': `document.title = 'x'\nexport const marker = 1\n`,
          'dep.ts': `import './setup'\nexport const label = (v: string) => v.trim()\n`,
        },
        (dir) => {
          const file = path.join(dir, 'schema.ts')
          const source = schemaSource(`import {label} from './dep'`, 'label')
          fs.writeFileSync(file, source, 'utf8')
          const res = outlineModule(file, source, diskOpts)
          expect(res.sites).toEqual([])
          expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
        },
      )
    })

    test.each([
      ['an extensionless file', 'ui.tsx', './ui'],
      ['a directory index', 'ui/index.tsx', './ui'],
    ])('resolves %s without a resolver of its own', (_name, uiFile, specifier) => {
      withTempModules({}, (dir) => {
        fs.mkdirSync(path.dirname(path.join(dir, uiFile)), {recursive: true})
        fs.writeFileSync(path.join(dir, uiFile), `export const label = () => <b>label</b>\n`)
        const file = path.join(dir, 'schema.ts')
        const source = schemaSource(`import {label} from '${specifier}'`, 'label')
        const res = outlineModule(file, source, {readFile: diskReader})
        expect(res.sites).toEqual([])
        expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
      })
    })

    test.each([
      ['an anonymous default function', `export default function () {\n  return <b />\n}\n`],
      ['an anonymous default arrow', `export default () => <b />\n`],
      [
        'an anonymous default class',
        `export default class {\n  m() {\n    return window\n  }\n}\n`,
      ],
      ['a default expression', `export default [document.title]\n`],
    ])('flags %s that is impure', (_name, uiModule) => {
      withTempModules({'ui.tsx': uiModule}, (dir) => {
        const file = path.join(dir, 'schema.ts')
        const source = schemaSource(`import Thing from './ui'`, 'Thing')
        fs.writeFileSync(file, source, 'utf8')
        const res = outlineModule(file, source, diskOpts)
        expect(res.sites).toEqual([])
        expect(res.diagnostics.map((d) => d.code)).toContain('TRANSITIVE_UNSAFE_IMPORT')
      })
    })

    test('keeps a pure anonymous default export', () => {
      withTempModules({'pure.ts': `export default (v: string) => v.trim()\n`}, (dir) => {
        const file = path.join(dir, 'schema.ts')
        const source = schemaSource(`import Thing from './pure'`, 'Thing')
        fs.writeFileSync(file, source, 'utf8')
        const res = outlineModule(file, source, diskOpts)
        expect(res.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
        expect(res.sites).toHaveLength(1)
      })
    })
  })
})
