import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {type DocumentValidationResult} from '@sanity/validation'
import {afterAll, describe, expect, test} from 'vitest'

import {outlineModule} from '../src/outliner/outlineModule'
import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tempDirs: string[] = []

afterAll(() => {
  for (const dir of tempDirs) fs.rmSync(dir, {recursive: true, force: true})
})

/** A document type with one field per expression, which reports its value as the error message. */
const reporting = (...expressions: string[]) => `
  export const schemaTypes = [
    {
      name: 'doc',
      type: 'document',
      fields: [
        ${expressions
          .map(
            (expression, index) => `{
              name: 'field${index}',
              type: 'string',
              validation: (rule: any) => rule.custom((value: any, context: any) => String(${expression})),
            },`,
          )
          .join('\n')}
      ],
    },
  ]
`

function outlineFiles(files: Record<string, string>) {
  return outlineModule('/virtual/schema.ts', files['schema.ts'], {
    readFile: (file) => files[path.relative('/virtual', file)],
  })
}

function writeFiles(files: Record<string, string>) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-analysis-'))
  tempDirs.push(dir)
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content, 'utf8')
  }
  return {
    schemaEntry: path.join(dir, 'schema.ts'),
    schemaRootDir: dir,
    packageAnchorDir: PKG_DIR,
    outDir: path.join(dir, 'out'),
  }
}

async function buildForServer(files: Record<string, string>) {
  const result = await buildValidationOnlyTarget(writeFiles(files))
  const bundle = await import(result.outputPath!)
  const getMessages = async (): Promise<string[]> => {
    const validation: DocumentValidationResult = await bundle.validate({
      document: {_id: 'a', _type: 'doc', field0: 'x'},
      customValidation: true,
    })
    return validation.markers.map((marker) => marker.message)
  }
  return {bundle, getMessages}
}

describe('browser reads while a helper module loads', () => {
  const HELPER = 'export const trim = (value: string) => value.trim()'
  const outlineHelper = (code: string) =>
    outlineFiles({
      'helper.ts': `${code}\n${HELPER}`,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    })

  test.each([
    ['the server branch', `const a = typeof window === 'undefined' ? document.title : 'x'`],
    [
      'the else branch',
      `if (typeof window !== 'undefined') {\n} else {\n  document.title = 'x'\n}`,
    ],
    ['an inverted guard', `if (!(typeof window !== 'undefined')) document.title = 'x'`],
    ['the right side of ||', `const a = typeof window !== 'undefined' || document.title`],
    ['the right side of && on the server', `typeof window === 'undefined' && document.write('x')`],
    [
      'a check that may pass on a server',
      `if (typeof navigator !== 'undefined') document.title = 'x'`,
    ],
    [
      'an unrelated condition',
      `if (typeof window !== 'undefined' || Date.now()) document.title = 'x'`,
    ],
    ['a field of a constructed class', `class A {\n  x = window.name\n}\nconst a = new A()`],
    [
      'a field constructed before use',
      `const make = () => new A()\nclass A {\n  x = window.name\n}\nmake()`,
    ],
    [
      'an inherited field',
      `class A {\n  x = window.name\n}\nclass B extends A {}\nconst b = new B()`,
    ],
    ['a constructor', `class A {\n  constructor() {\n    window.name\n  }\n}\nconst a = new A()`],
    ['a function called by another name', `const f = () => window.name\nconst g = f\ng()`],
    [
      'a class constructed by another name',
      `class A {\n  x = window.name\n}\nconst B = A\nnew B()`,
    ],
    [
      'a static method',
      `class A {\n  static init() {\n    return globalThis.document?.title\n  }\n}\nA.init()`,
    ],
    [
      'an inherited method of an instance',
      `class A {\n  show() {\n    return globalThis.document?.title\n  }\n}\nclass B extends A {}\nconst b = new B()\nb.show()`,
    ],
    [
      'a method that a constructor calls',
      `class A {\n  constructor() {\n    this.show()\n  }\n  show() {\n    return globalThis.document?.title\n  }\n}\nnew A()`,
    ],
    [
      'a function that another one returns',
      `const getSetUp = () => () => globalThis.document?.title\ngetSetUp()()`,
    ],
    ['a method of an object', `const o = {init: () => window.name}\no.init()`],
    [
      'a local function called during load',
      `function init() {\n  function inner() {\n    return globalThis.document?.title\n  }\n  inner()\n}\ninit()`,
    ],
    [
      'a local function shadowing a module declaration',
      `function helper() {\n  return 1\n}\nfunction init() {\n  const helper = () => globalThis.document?.title\n  helper()\n}\ninit()`,
    ],
    [
      'a branch whose guard shadows a module browser check via parameter',
      `const isBrowser = typeof window !== 'undefined'\nfunction init(isBrowser: boolean) {\n  if (isBrowser) return globalThis.document?.title\n  return null\n}\ninit(true)`,
    ],
    [
      'a branch whose guard shadows a module browser check via inner const',
      `const isBrowser = typeof window !== 'undefined'\nfunction init() {\n  const isBrowser = true\n  if (isBrowser) return globalThis.document?.title\n  return null\n}\ninit()`,
    ],
  ])('rejects a read in %s', (_name, code) => {
    const res = outlineHelper(code)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test.each([
    ['the browser branch', `const a = typeof window === 'undefined' ? 'x' : window.name`],
    [
      'a parenthesized typeof check',
      `const a = typeof (window) === 'undefined' ? 'x' : window.name`,
    ],
    ['a combined guard', `if (typeof window !== 'undefined' && window.name) document.title = 'x'`],
    ['a reversed comparison', `if ('undefined' !== typeof document) document.title = 'x'`],
    ['a type comparison', `if (typeof window === 'object') document.title = 'x'`],
    [
      'a named guard',
      `const isBrowser = typeof window !== 'undefined'\nif (isBrowser) document.title = 'x'`,
    ],
    [
      'a function that returns early on the server',
      `function init() {\n  if (typeof window === 'undefined') return\n  document.title = 'x'\n}\ninit()`,
    ],
    [
      'a method of a constructed class',
      `class A {\n  show() {\n    return window.name\n  }\n  static open() {\n    return document.title\n  }\n}\nconst a = new A()`,
    ],
  ])('accepts a read in %s', (_name, code) => {
    const res = outlineHelper(code)
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('follows a call through a namespace import', () => {
    const files = {
      'boot.ts': `export const run = () => window.name\nexport const other = () => document.title\n`,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    }
    const res = outlineFiles({
      ...files,
      'helper.ts': `import * as boot from './boot'\nboot.run()\n${HELPER}`,
    })
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
    expect(res.diagnostics[0].message).toContain(`'window'`)
  })
})

describe('loading the built bundle', () => {
  // The function that runs is only known once the module is evaluated
  const HELPER = `
    const setups = {name: () => window.name}
    Reflect.get(setups, 'name')()
    export const trim = (value: string) => value.trim()
  `
  const files = (helper: string) => ({
    'helper.ts': helper,
    'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
  })

  test('fails a worker build whose chunk needs a browser to load', {timeout: 30_000}, async () => {
    expect(outlineFiles(files(HELPER)).diagnostics).toEqual([])
    await expect(
      buildStudioTarget({...writeFiles(files(HELPER)), emitWorker: true}),
    ).rejects.toThrow(
      /worker bundle does not load outside a browser: ReferenceError: window is not defined/,
    )
  })

  test('fails a server build that throws while it loads', {timeout: 30_000}, async () => {
    const helper = `export const trim = JSON.parse('{')\n`
    await expect(buildValidationOnlyTarget(writeFiles(files(helper)))).rejects.toThrow(
      /server bundle does not load outside a browser: SyntaxError/,
    )
  })

  test('does not wait for timers that the schema leaves running', {timeout: 30_000}, async () => {
    const helper = `setInterval(() => {}, 1000)\nexport const trim = (value: string) => value.trim()`
    const result = await buildValidationOnlyTarget(writeFiles(files(helper)))
    expect(result.purityAudit.passed).toBe(true)
  })
})

describe('the schema export', () => {
  const TYPES = `[{name: 'doc', type: 'document', fields: [{name: 'field0', type: 'string'}]}]`

  test.each([
    ['a named export', `export const schemaTypes = ${TYPES}`],
    ['a local export list', `const types = ${TYPES}\nexport {types as schemaTypes}`],
    [
      'a renamed export next to a default',
      `const schemaTypes = ${TYPES}\nexport {schemaTypes as types}\nexport default schemaTypes`,
    ],
    ['a comment that mentions it', `// export {schemaTypes}\nexport default ${TYPES}`],
    ['a star export of something else', `export * from './other'\nexport default ${TYPES}`],
    ['a star export', `export * from './types'`],
    ['a namespace export', `export * as schemaTypes from './single'`],
  ])('is found through %s', {timeout: 30_000}, async (_name, schema) => {
    const {bundle} = await buildForServer({
      'schema.ts': schema,
      'other.ts': 'export const other = 1\n',
      'types.ts': `export const schemaTypes = ${TYPES}\n`,
      'single.ts': `export const doc = ${TYPES}[0]\n`,
    })
    expect(bundle.getValidationSchema().get('doc')).toBeDefined()
  })

  test('is required', {timeout: 30_000}, async () => {
    await expect(
      buildValidationOnlyTarget(writeFiles({'schema.ts': `export const types = ${TYPES}\n`})),
    ).rejects.toThrow(/must export the schema types as 'schemaTypes' or as its default export/)
  })
})

describe('state shared between outlined code and the rest of the module', () => {
  test.each([
    [
      'a shared helper runs on load',
      `let count = 0
       const next = () => ++count
       next()`,
      'next()',
      '2',
    ],
    [
      'other code reads what the callback changes',
      `const seen = new Set()
       export const getSeen = () => [...seen]`,
      'seen.add(value).size',
      '1',
    ],
    [
      'it is exported and changed by the callback',
      `export const seen = new Set()`,
      'seen.add(value).size',
      '1',
    ],
    [
      'pure top-level setup mutates through a wrapper object',
      `const names: string[] = []
       const registry = {names}
       registry.names.push('a')`,
      'names.join()',
      'a',
    ],
    [
      'pure top-level setup mutates through fn.call',
      `const names: string[] = []
       const add = (list: string[], item: string) => list.push(item)
       add.call(null, names, 'a')`,
      'names.join()',
      'a',
    ],
    [
      'pure top-level setup mutates through a returned function',
      `const names: string[] = []
       const getAdder = () => (item: string) => names.push(item)
       getAdder()('a')`,
      'names.join()',
      'a',
    ],
  ])(
    'shares the declaration through the generated chunk when %s',
    {timeout: 30_000},
    async (_name, code, expression, expected) => {
      const {getMessages} = await buildForServer({
        'schema.ts': `${code}\n${reporting(expression)}`,
      })
      expect(await getMessages()).toEqual([expected])
    },
  )

  test(
    'shares the declaration when pure top-level setup mutates through a helper in another module',
    {timeout: 30_000},
    async () => {
      const {getMessages} = await buildForServer({
        'mutator.ts': `export const pushItem = (list: string[], item: string) => list.push(item)\n`,
        'schema.ts': `
          import {pushItem} from './mutator'
          const names: string[] = []
          pushItem(names, 'a')
          ${reporting('names.join()')}
        `,
      })
      expect(await getMessages()).toEqual(['a'])
    },
  )

  const SETTINGS = `export const settings = {limit: 1}\n`
  const CONFIGURE = `import {settings} from './settings'\nexport const configure = () => {\n  settings.limit = 10\n}\n`

  test.each([
    [
      'a function declared here',
      `const state = {limit: 1}
       function configure() {
         state.limit = 10
       }
       configure()
       const DOUBLE = state.limit * 2`,
    ],
    [
      'the initializer of another declaration',
      `const state = {limit: 1}
       const configure = () => (state.limit = 10)
       export const ready = configure()
       const DOUBLE = state.limit * 2`,
    ],
    [
      'an imported function',
      `import {settings} from './settings'
       import {configure} from './configure'
       configure()
       const DOUBLE = settings.limit * 2`,
    ],
    [
      'a function that calls an imported one',
      `import {settings} from './settings'
       import {configure} from './configure'
       const setUp = () => configure()
       setUp()
       const DOUBLE = settings.limit * 2`,
    ],
  ])('reports a constant that reads what %s set up', (_name, code) => {
    const result = outlineFiles({
      'settings.ts': SETTINGS,
      'configure.ts': CONFIGURE,
      'schema.ts': `${code}\n${reporting('String(DOUBLE)')}`,
    })
    expect(result.diagnostics.map((d) => [d.code, d.bindingName])).toEqual([
      ['IMPURE_MODULE_INITIALIZER', 'DOUBLE'],
    ])
  })

  test(
    'evaluates shared constants after the modules imported for their setup',
    {timeout: 30_000},
    async () => {
      const files = {
        'settings.ts': SETTINGS,
        'setup.ts': `import {settings} from './settings'\nsettings.limit = 10\n`,
        'schema.ts': `
          import {settings} from './settings'
          import './setup'
          const DOUBLE = settings.limit * 2
          ${reporting('String(DOUBLE)')}
        `,
      }
      const {getMessages} = await buildForServer(files)
      expect(await getMessages()).toEqual(['20'])

      const opts = writeFiles(files)
      const studio = await buildStudioTarget({...opts, emitWorker: false})
      const studioMod = await import(path.join(opts.outDir, studio.studioChunk.fileName))
      let message: unknown
      studioMod.schemaTypes[0].fields[0].validation({
        custom(fn: (value: unknown, context: unknown) => unknown) {
          message = fn('x', {})
          return this
        },
      })
      expect(message).toBe('20')
    },
  )

  test('settles the removed exports of modules that import each other', () => {
    const files: Record<string, string> = {
      'a.ts': `export * from './b'\nexport const size = 1\n`,
      'b.ts': `import {Text} from '@sanity/ui'\nimport {size} from './a'\nexport const label = Text\nexport const getSize = () => size\n`,
      'viaB.ts': `import {getSize} from './b'\nexport const useB = () => getSize\n`,
      'viaA.ts': `import {label} from './a'\nexport const useA = () => label\n`,
    }
    const cache = new Map()
    const [, viaA] = ['viaB.ts', 'viaA.ts'].map((name) =>
      outlineModule(
        `/virtual/${name}`,
        files[name],
        {readFile: (file) => files[path.relative('/virtual', file)]},
        cache,
      ),
    )
    expect([...viaA.removedExports.keys()]).toEqual(['useA'])
  })

  test.each([
    [
      'a wrapper object',
      `const names: string[] = []
       const registry = {names}
       export const register = (name: string) => registry.names.push(name)`,
    ],
    [
      'fn.call',
      `const names: string[] = []
       const add = (list: string[], name: string) => list.push(name)
       export const register = (name: string) => add.call(null, names, name)`,
    ],
    [
      'a returned function',
      `const names: string[] = []
       const getAdder = () => (name: string) => names.push(name)
       export const register = getAdder()`,
    ],
    [
      'a helper in another module',
      `import {pushItem} from './mutator'
       const names: string[] = []
       export const register = (name: string) => pushItem(names, name)`,
    ],
  ])(
    'Studio shares the single instance with %s while server/worker reports MUTATED_OUTSIDE_VALIDATION',
    {timeout: 30_000},
    async (_name, code) => {
      const files = {
        'mutator.ts': `export const pushItem = (list: string[], item: string) => list.push(item)\n`,
        'schema.ts': `${code}\n${reporting('names.join()')}`,
      }
      const opts = writeFiles(files)

      // Studio-only build shares `names` between `register` and the outlined callback (no stale copy!)
      const studio = await buildStudioTarget({...opts, emitWorker: false})
      const studioMod = await import(path.join(opts.outDir, studio.studioChunk.fileName))
      studioMod.register('from-studio')
      const field = studioMod.schemaTypes[0].fields[0]
      let customFn: ((value: unknown, context: unknown) => unknown) | undefined
      field.validation({
        custom(fn: (value: unknown, context: unknown) => unknown) {
          customFn = fn
          return this
        },
      })
      expect(customFn?.('x', {})).toBe('from-studio')

      // Server and worker builds fail with MUTATED_OUTSIDE_VALIDATION because `register` has no callers there
      await expect(
        buildValidationOnlyTarget({...opts, outDir: path.join(opts.schemaRootDir, 'server')}),
      ).rejects.toThrow(/MUTATED_OUTSIDE_VALIDATION.*'names'/s)
      await expect(
        buildStudioTarget({
          ...opts,
          emitWorker: true,
          outDir: path.join(opts.schemaRootDir, 'worker'),
        }),
      ).rejects.toThrow(/MUTATED_OUTSIDE_VALIDATION.*'names'/s)
    },
  )

  test.each([
    [
      'an exported helper changes it',
      `const names: string[] = []
       export const register = (name: string) => names.push(name)`,
      `register('a') && names.join()`,
    ],
    [
      'it is changed through another name',
      `const names: string[] = []
       export function register(name: string) {
         const list = names
         list.push(name)
       }`,
      'names.join()',
    ],
    [
      'a part of it is changed through another name',
      `const state = {names: ['a']}
       const {names} = state
       export const register = (name: string) => names.push(name)`,
      'state.names.join()',
    ],
    [
      'a function that is not outlined changes it',
      `const names: string[] = []
       const add = (list: string[], name: string) => list.push(name)
       export const register = (name: string) => add(names, name)`,
      'names.join()',
    ],
    [
      'a method called by a string key changes it',
      `const names: string[] = []\nexport const register = (name: string) => names['push'](name)`,
      'names.join()',
    ],
    [
      'Object.assign called by a string key changes it',
      `const names: any = {}\nexport const register = (name: any) => Object['assign'](names, name)`,
      'names.a',
    ],
    [
      'a function called by another name changes it',
      `const names: string[] = []
       const add = (list: string[]) => list.push('x')
       const run = add
       export const register = () => run(names)`,
      'names.join()',
    ],
    [
      'a method of a local object changes it',
      `const names: string[] = []
       const api = {
         add(list: string[]) {
           list.push('x')
         },
       }
       export const register = () => api.add(names)`,
      'names.join()',
    ],
    [
      'a named callback changes its items',
      `const items = [{label: 'a'}]
       function mark(item: {label: string}) {
         item.label = 'b'
       }
       export const markAll = () => items.forEach(mark)`,
      'items[0].label',
    ],
    [
      'a rest parameter changes its items',
      `const item = {label: 'a'}
       const mark = (...items: Array<{label: string}>) => items.forEach((each) => (each.label = 'b'))
       export const markOne = () => mark(item)`,
      'item.label',
    ],
    [
      'its items are changed in a loop',
      `const items = [{label: 'a'}]
       export function rename() {
         for (const item of items) item.label = 'b'
         items.forEach((item) => (item.label = 'c'))
       }`,
      'items[0].label',
    ],
    [
      'a dropped browser top-level statement changes it',
      `const names: string[] = []
       if (typeof window !== 'undefined') names.push('browser')`,
      'names.join()',
    ],
    [
      'a dropped UI component changes it',
      `const names: string[] = []
       function MyInput() {
         names.push('ui')
         return <input />
       }`,
      'names.join()',
    ],
  ])('reports MUTATED_OUTSIDE_VALIDATION when %s', (_name, code, expression) => {
    const res = outlineModule('/virtual/schema.tsx', `${code}\n${reporting(expression)}`, {
      readFile: () => undefined,
    })
    expect(res.sites).toHaveLength(1)
    expect(new Set(res.projectionDiagnostics.map((d) => d.code))).toEqual(
      new Set(['MUTATED_OUTSIDE_VALIDATION']),
    )
  })

  test('reports MUTATED_OUTSIDE_VALIDATION when a stripped UI schema property mutates a shared constant', () => {
    const res = outlineFiles({
      'schema.ts': `
        const names: string[] = []
        export const schemaTypes = [
          {
            name: 'doc',
            type: 'document',
            preview: {
              prepare(val: any) {
                names.push(val.title)
                return val
              },
            },
            fields: [
              {
                name: 'field0',
                type: 'string',
                validation: (rule: any) => rule.custom(() => names.join()),
              },
            ],
          },
        ]
      `,
    })
    expect(res.sites).toHaveLength(1)
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
  })

  test('reports MUTATED_OUTSIDE_VALIDATION when dropped UI code mutates an imported constant', () => {
    const res = outlineFiles({
      'state.ts': `export const names: string[] = []\n`,
      'schema.ts': `
        import {names} from './state'
        if (typeof window !== 'undefined') names.push('browser')
        ${reporting('names.join()')}
      `,
    })
    expect(res.sites).toHaveLength(1)
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
  })

  test.each([
    ['an existing variable', `let item: any\nfor (item of items) item.label = 'b'`],
    ['a destructured existing variable', `let meta: any\nfor ({meta} of items) meta.label = 'b'`],
    ['a property', `for (items[0].label of ['b']) {}`],
    ['a property by key', `for (items[0].label in {b: 1}) {}`],
  ])('reports MUTATED_OUTSIDE_VALIDATION when an exported loop assigns to %s', (_name, loop) => {
    const res = outlineFiles({
      'schema.ts': `
        const items: any[] = [{label: 'a', meta: {}}]
        export function rename() {
          ${loop}
        }
        ${reporting('items[0].label')}
      `,
    })
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
  })

  test('outlines a constant that other code only reads', () => {
    const res = outlineFiles({
      'schema.ts': `
        const LEVELS = [{value: 'a'}, {value: 'b'}]
        export const byValue = LEVELS.reduce((all: any, level) => {
          all[level.value] = level
          return all
        }, {})
        export function toRows(list = LEVELS) {
          const rows: unknown[] = []
          for (const {value} of list) rows.push(value)
          return rows
        }
        export function shadow(LEVELS: string[]) {
          LEVELS.push('x')
        }
        const getSize = (list: unknown[]) => list.length
        const api = {getSize, isKnown: (level: any) => level.value !== 'x'}
        const size = api.getSize
        export const summary = () => [size(LEVELS), api['getSize'](LEVELS), LEVELS.map(api.isKnown)]
        ${reporting('LEVELS.some((level) => level.value === value)')}
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.projectionDiagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('outlines callbacks that only share state with each other', () => {
    const res = outlineFiles({
      'schema.ts': `
        let cache: RegExp | undefined
        const getPattern = () => (cache ??= /x/)
        ${reporting('getPattern().test(value)', 'getPattern().source')}
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.projectionDiagnostics).toEqual([])
    expect(res.sites).toHaveLength(2)
    expect(res.chunkCode?.match(/let cache/g)).toHaveLength(1)
  })

  test('shares state with an unextractable callback in Studio while still reporting its error', () => {
    const res = outlineFiles({
      'schema.ts': `
        const seen = new Set()
        ${reporting('seen.add(value).size', 'seen.add(window.name).size', '1')}
      `,
    })
    // field0 and field2 outline; field1 reports DOM_GLOBAL_ACCESS and shares `seen` via the chunk
    expect(res.sites.map((site) => site.fieldPathHint)).toEqual([
      'doc.field0.validation',
      'doc.field2.validation',
    ])
    expect(res.studioCode).toContain('as seen')
    expect(res.diagnostics.map((d) => d.code)).toEqual(['DOM_GLOBAL_ACCESS'])
  })
})

describe('Studio session bindings in helper modules', () => {
  const outlineWithHelper = (helper: string, imported = 'canEdit') =>
    outlineFiles({
      'helper.ts': helper,
      'schema.ts': `import {${imported}} from './helper'\n${reporting('canEdit(value)')}`,
    })

  test.each([
    [
      'reads its own currentUser',
      `let currentUser: any = null
       export const setUser = (user: any) => {
         currentUser = user
       }
       export const canEdit = () => currentUser?.role === 'admin'`,
    ],
    [
      'calls its own getStudioCurrentUser',
      `const getStudioCurrentUser = () => ({role: 'admin'})
       export const canEdit = () => getStudioCurrentUser().role === 'admin'`,
    ],
  ])('rejects a helper that %s', (_name, helper) => {
    const res = outlineWithHelper(helper)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test('rejects a session binding that is imported under another name', () => {
    const res = outlineWithHelper(
      `export let currentUser: any = null\nexport const setUser = (user: any) => (currentUser = user)`,
      'currentUser as canEdit',
    )
    expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CURRENT_USER_BINDING'])
  })

  test('accepts a helper that reads a currentUser property on a field value (not validation context)', () => {
    const res = outlineWithHelper(
      `export const canEdit = (input: any) => {
         const {currentUser} = input
         return currentUser?.role === 'admin'
       }`,
    )
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })
})

// The same code must get the same answer wherever the rule keeps it
describe.each([
  [
    'in the schema file',
    (helper: string) => ({'schema.ts': `${helper}\n${reporting('helper(value, context)')}`}),
  ],
  [
    'in an imported helper',
    (helper: string) => ({
      'helper.ts': `export ${helper}`,
      'schema.ts': `import {helper} from './helper'\n${reporting('helper(value, context)')}`,
    }),
  ],
  [
    'in a lifted factory local',
    (helper: string) => ({
      'schema.ts': `
        export function makeField() {
          ${helper}
          return {
            name: 'a',
            type: 'string',
            validation: (rule: any) => rule.custom((value: any, context: any) => helper(value, context)),
          }
        }
      `,
    }),
  ],
])('names used %s', (_place, getFiles) => {
  const outline = (helper: string) => {
    const files: Record<string, string> = getFiles(helper)
    return outlineModule('/virtual/schema.ts', files['schema.ts'], {
      liftClosureParams: true,
      readFile: (file) => files[path.relative('/virtual', file)],
    })
  }

  test.each([
    ['has a parameter named like a hook', `const helper = (useCache: any) => (useCache ? 1 : 2)`],
    [
      'uses standard globals',
      `const helper = () => [performance.now(), new WeakRef({}), new FormData(), new Blob([]), setInterval]`,
    ],
  ])('are accepted when the code %s', (_name, helper) => {
    const res = outline(helper)
    expect(res.diagnostics.filter((d) => d.severity === 'error')).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test.each([
    [
      'destructures currentUser from context',
      `const helper = (_: any, {currentUser}: any) => currentUser?.role`,
    ],
    [
      'assigns context.currentUser to a local',
      `const helper = (_: any, context: any) => {
        const currentUser = context.currentUser
        return [1].some(() => currentUser?.role === 'admin')
      }`,
    ],
  ])('are rejected when the code %s', (_name, helper) => {
    const res = outline(helper)
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(res.sites).toEqual([])
    expect(errors.map((d) => d.code)).toEqual(['CONTEXT_CURRENT_USER_ACCESS'])
  })

  test.each([
    ['process', `const helper = () => process.env.SANITY_STUDIO_LIMIT`],
    ['Buffer', `const helper = (value: any) => Buffer.from(value)`],
    ['useClient', `const helper = () => useClient()`],
    ['currentUser', `const helper = () => currentUser.role`],
    ['globalThis.process', `const helper = () => globalThis.process.env.SANITY_STUDIO_LIMIT`],
    ['globalThis.process', `const helper = () => (globalThis as any)['process'].env`],
    [
      'globalThis.process',
      `const helper = () => {\n  const {process: p} = globalThis\n  return p.env\n}`,
    ],
    ['globalThis.Buffer', `const helper = (value: any) => globalThis.Buffer.from(value)`],
    ['import.meta', `const helper = () => import.meta.env.SANITY_STUDIO_LIMIT`],
    ['import.meta', `const helper = () => import.meta.url`],
  ])('are rejected when the code reads the global %s', (name, helper) => {
    const res = outline(helper)
    expect(res.sites).toEqual([])
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(errors).toHaveLength(1)
    expect(errors[0].message).toContain(`'${name}'`)
  })
})

describe('environment variables', () => {
  test.each([
    [
      'a constant of the schema file',
      {'schema.ts': `const LIMIT = process.env.LIMIT\n${reporting('LIMIT')}`},
    ],
    [
      'a constant that reads import.meta.env',
      {'schema.ts': `const LIMIT = import.meta.env?.LIMIT\n${reporting('LIMIT')}`},
    ],
    [
      'a shared env module',
      {
        'env.ts': `export const apiVersion = process.env.API_VERSION || '2025-01-01'\n`,
        'schema.ts': `import {apiVersion} from './env'\n${reporting('apiVersion')}`,
      },
    ],
    [
      'the process module',
      {'schema.ts': `import process from 'node:process'\n${reporting('process.env.LIMIT')}`},
    ],
    [
      'a named import of the process module',
      {'schema.ts': `import {env} from 'process'\n${reporting('env.LIMIT')}`},
    ],
    [
      'the process module in a helper',
      {
        'helper.ts': `import {env} from 'node:process'\nexport const getLimit = () => env.LIMIT\n`,
        'schema.ts': `import {getLimit} from './helper'\n${reporting('getLimit()')}`,
      },
    ],
  ])('are rejected when a rule reads them through %s', (_name, files) => {
    const res = outlineFiles(files)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.filter((d) => d.severity === 'error')).toHaveLength(1)
  })

  const FIELD = `name: 'a', type: 'slug'`
  const RULE_PLACES: Array<[string, (rule: string) => string]> = [
    [
      'under a key held in a constant',
      (rule) => `const KEY = 'validation'\nexport const s = {${FIELD}, [KEY]: ${rule}}`,
    ],
    [
      'in a list under a key held in a constant',
      (rule) => `const KEY = 'validation'\nexport const s = {${FIELD}, [KEY]: [${rule}]}`,
    ],
    [
      'as isUnique under a key held in a constant',
      (rule) => `const KEY = 'isUnique'\nexport const s = {${FIELD}, options: {[KEY]: ${rule}}}`,
    ],
    [
      'under an unknown key',
      (rule) => `import {KEY} from 'some-lib'\nexport const s = {${FIELD}, [KEY]: ${rule}}`,
    ],
    [
      'in a spread object',
      (rule) => `const shared = {validation: ${rule}}\nexport const s = {...shared, ${FIELD}}`,
    ],
    [
      'in a shared options object',
      (rule) => `const options = {isUnique: ${rule}}\nexport const s = {${FIELD}, options}`,
    ],
    [
      'in a condition',
      (rule) => `export const s = {${FIELD}, validation: 1 > 0 ? ${rule} : undefined}`,
    ],
    [
      'returned by a function',
      (rule) => `const make = () => ${rule}\nexport const s = {${FIELD}, validation: make()}`,
    ],
    [
      'in a spread list',
      (rule) => `const shared = [${rule}]\nexport const s = {${FIELD}, validation: [...shared]}`,
    ],
  ]
  const HELPER = `export const getLimit = () => process.env.LIMIT\nexport const three = () => 3\n`

  describe.each(RULE_PLACES)('in a rule %s', (_place, place) => {
    test.each([
      ['process.env', '', 'process.env.LIMIT'],
      ['import.meta', '', 'import.meta.env?.LIMIT'],
      ['a constant', `const LIMIT = process.env.LIMIT\n`, 'LIMIT'],
      ['a helper', `import {getLimit} from './helper'\n`, 'getLimit()'],
    ])('are rejected when read through %s', (_name, header, value) => {
      const source = header + place(`(rule: any) => rule.max(${value})`)
      const res = outlineFiles({'helper.ts': HELPER, 'schema.ts': source})
      const errors = [...res.diagnostics, ...res.projectionDiagnostics]
      expect(errors).toHaveLength(1)
      expect(errors[0].severity).toBe('error')
      expect(res.sites).toEqual([])
      expect(res.validationOnlyCode).not.toContain(value)
      expect(res.studioCode).toBe(source)
    })

    test('do not matter for a rule that uses other code', () => {
      const source = `import {three} from './helper'\n${place('(rule: any) => rule.max(three())')}`
      const res = outlineFiles({'helper.ts': HELPER, 'schema.ts': source})
      expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
    })
  })

  test('do not matter outside of rules', () => {
    const res = outlineFiles({
      'helper.ts': `export const url = process.env.URL\nexport const trim = (v: string) => v.trim()\n`,
      'schema.ts': `
        import {trim} from './helper'
        export const projectId = globalThis.process?.env.PROJECT_ID
        export const mode = import.meta.env?.MODE
        ${reporting('trim(value)')}
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.projectionDiagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })
})

describe('values that setup code of a helper module changes', () => {
  const outlineHelper = (helper: string) =>
    outlineFiles({
      'helper.ts': `${helper}\nexport const getLimit = () => state.limit\n`,
      'schema.ts': `import {getLimit} from './helper'\n${reporting('getLimit()')}`,
    })

  test.each([
    ['a statement', `const state: any = {}\nstate.limit = process.env.LIMIT`],
    [
      'a function that runs on load',
      `const state: any = {}\nfunction init() {\n  state.limit = process.env.LIMIT\n}\ninit()`,
    ],
    [
      'an argument of a function that runs on load',
      `const state: any = {}\nfunction init(limit: any) {\n  state.limit = limit\n}\ninit(import.meta.env?.LIMIT)`,
    ],
    [
      'an alias of globalThis',
      `const g: any = globalThis\nconst state: any = {}\nstate.limit = g.document?.title`,
    ],
  ])('are checked when %s sets them', (_name, helper) => {
    const res = outlineHelper(helper)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test('are accepted when the setup code is pure', () => {
    const res = outlineHelper(
      `const state: any = {}\nfunction init(limit: number) {\n  state.limit = limit\n}\ninit(3)
       export const url = process.env.URL`,
    )
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('are rejected when an unrelated alias of globalThis is read on load', () => {
    const res = outlineHelper(
      `const g: any = globalThis\ng.document?.write('x')\nconst state = {limit: 1}`,
    )
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
    expect(res.diagnostics[0].message).toContain('globalThis')
  })
})

describe('helper modules whose exports are not ES module declarations', () => {
  const outlineHelper = (file: string, helper: string, statement: string, expression: string) =>
    outlineFiles({
      [file]: helper,
      'schema.ts': `${statement}\n${reporting(expression)}`,
    })

  test.each([
    ['module.exports', `module.exports = {check: () => process.env.LIMIT}`],
    ['a property of module.exports', `module.exports.check = () => typeof window`],
    ['exports', `exports.check = () => currentUser.role`],
    ['a local function', `function check() {\n  return window.name\n}\nmodule.exports = {check}`],
    ['require', `const {check} = require('./other')\nmodule.exports = {check}`],
    ['session state', `let currentUser = null\nexports.check = () => currentUser`],
  ])('checks CommonJS code that uses %s', (_name, helper) => {
    for (const [statement, expression] of [
      [`import {check} from './helper.cjs'`, 'check(value)'],
      [`import helper from './helper.cjs'`, 'helper.check(value)'],
      [`import * as helper from './helper.cjs'`, 'helper.check(value)'],
    ]) {
      const res = outlineHelper('helper.cjs', helper, statement, expression)
      expect(res.sites).toEqual([])
      expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
    }
  })

  test('runs rules that use a pure CommonJS helper', {timeout: 30_000}, async () => {
    const {getMessages} = await buildForServer({
      'helper.cjs': `const PREFIX = 'pure'\nmodule.exports = {check: (value) => PREFIX + ' ' + value}\n`,
      'schema.ts': `import {check} from './helper.cjs'\n${reporting('check(value)')}`,
    })
    expect(await getMessages()).toEqual(['pure x'])
  })

  test('rejects an export that cannot be found', () => {
    const res = outlineHelper(
      'helper.ts',
      `namespace Helper {\n  export const check = () => window.name\n}\nexport {Helper}`,
      `import {Helper} from './helper'`,
      'Helper.check()',
    )
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test('finds an export behind several star exports', () => {
    const files = {
      'helper.ts': `export * from './first'\nexport * from './second'\nexport * from 'some-package'\n`,
      'first.ts': `export const other = 1\n`,
      'second.ts': `export const check = () => 'ok'\n`,
      'schema.ts': `import {check} from './helper'\n${reporting('check()')}`,
    }
    expect(outlineFiles(files).diagnostics).toEqual([])
    const impure = outlineFiles({...files, 'second.ts': `export const check = () => window.name\n`})
    expect(impure.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })
})

describe('scopes', () => {
  const outlineCode = (code: string, expression: string) =>
    outlineFiles({'schema.ts': `${code}\n${reporting(expression)}`})

  test.each([
    [
      'a function',
      `const read = (value: any, get = (document: any) => document.title) => get(value)`,
    ],
    [
      'a destructured parameter',
      `const read = ({get = (window: any) => window.x}: any) => get({})`,
    ],
    [
      'a method',
      `const read = (value: any) => ({run(get = (document: any) => document.title) { return get(value) }}).run()`,
    ],
  ])('include functions in the parameter defaults of %s', (_name, code) => {
    const res = outlineCode(code, 'read(value)')
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test.each([
    ['', `const read = (get = () => document.title) => get()`],
    [
      ' when the body declares a constant of that name',
      `const read = (get = () => document.title) => {\n  const document = {title: 'x'}\n  return get() + document.title\n}`,
    ],
    [
      ' when the body declares a variable of that name',
      `function read(get = () => window.name) {\n  var window: any = {}\n  return get() + window.x\n}`,
    ],
    [
      ' when the body declares a function of that name',
      `const read = ({get = () => window.name}: any) => {\n  function window() {}\n  return get() + window\n}`,
    ],
  ])('still see browser globals in parameter defaults%s', (_name, code) => {
    const res = outlineCode(code, 'read({})')
    expect(res.sites).toEqual([])
    expect(res.diagnostics).toHaveLength(1)
  })

  test('let the body of a function with parameter defaults use its own names', () => {
    const res = outlineCode(
      `const read = (suffix = '!') => {
         const document = {title: 'x'}
         if (suffix) {
           var window: any = {}
         }
         return document.title + suffix + window
       }`,
      'read()',
    )
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('include enums that are declared in a function', {timeout: 30_000}, async () => {
    const {getMessages} = await buildForServer({
      'schema.ts': `
        enum Level {
          High = 1,
        }
        const outer = () => Level.High
        const inner = () => {
          enum Level {
            Low = 1,
            High = Low + 1,
          }
          return Level.High
        }
        const only = () => {
          enum Tier {
            Top = 3,
          }
          return Tier.Top
        }
        ${reporting('[outer(), inner(), only()].join()')}
      `,
    })
    expect(await getMessages()).toEqual(['1,2,3'])
  })

  test('reject a local enum that reads a browser global', () => {
    const res = outlineCode(
      `const read = () => {\n  enum Size {\n    Width = window.innerWidth,\n  }\n  return Size.Width\n}`,
      'read()',
    )
    expect(res.sites).toEqual([])
  })

  test.each([
    ['a cast', '(max as any) = 1'],
    ['a non-null assertion', 'max! = 1'],
    ['an update of a cast', '(max as any)++'],
    ['a destructured cast', '[(max as any)] = [1]'],
    ['a loop over a cast', 'for ((max as any) of [1]) {}'],
  ])('notice an assignment through %s', (_name, assignment) => {
    const source = `
      export function makeField(max: number) {
        ${assignment}
        return {name: 'a', type: 'string', validation: (rule: any) => rule.max(max)}
      }
    `
    const res = outlineModule('/virtual/schema.ts', source, {liftClosureParams: true})
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_CLOSURE_CAPTURE'])
  })
})

describe('arguments', () => {
  const factory = (callback: string) => `
    export function makeField(name: string) {
      return {name, type: 'string', validation: ${callback}}
    }
  `

  test.each([
    ['directly', '(rule: any) => rule.max(arguments.length)'],
    ['in a nested arrow', '(rule: any) => rule.custom(() => arguments[0])'],
  ])('rejects an arrow that reads the arguments of its factory %s', (_name, callback) => {
    const res = outlineFiles({'schema.ts': factory(callback)})
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => [d.code, d.bindingName])).toEqual([
      ['THIS_OR_SUPER_CAPTURE', 'arguments'],
    ])
  })

  test.each([
    ['a function callback', 'function (rule: any) {\n  return rule.max(arguments.length)\n}'],
    [
      'a function inside the arrow',
      '(rule: any) => rule.custom(function () {\n  return arguments[0]\n})',
    ],
  ])('accepts %s that reads its own arguments', (_name, callback) => {
    const res = outlineFiles({'schema.ts': factory(callback)})
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })
})

describe('enums', () => {
  test('runs rules that read enums', {timeout: 30_000}, async () => {
    const {getMessages} = await buildForServer({
      'levels.ts': `export enum Level {\n  Low = 1,\n  High = Low + 1,\n}\n`,
      'schema.ts': `
        import {Level} from './levels'
        const OFFSET = 10
        enum Local {
          A = OFFSET,
          B = A * 2,
          Name = 'text',
        }
        const enum Constant {
          C = 5,
        }
        ${reporting('[Level.High, Level[1], Local.B, Local.Name, Constant.C].join()')}
      `,
    })
    expect(await getMessages()).toEqual(['2,Low,20,text,5'])
  })

  test('keeps enums that the schema itself uses', {timeout: 30_000}, async () => {
    const {bundle, getMessages} = await buildForServer({
      'schema.ts': `
        export enum Name {
          Doc = 'doc',
        }
        export const schemaTypes = [
          {
            name: Name.Doc,
            type: 'document',
            fields: [{name: 'field0', type: 'string', validation: (rule: any) => rule.min(5)}],
          },
        ]
      `,
    })
    expect(bundle.getValidationSchema().get('doc')).toBeDefined()
    expect(await getMessages()).toHaveLength(1)
  })

  test(
    'resolves names to enum members that are declared as strings',
    {timeout: 30_000},
    async () => {
      const {getMessages} = await buildForServer({
        'schema.ts': `enum Size {\n  'window' = 5,\n  Same = window,\n}\n${reporting('Size.Same')}`,
      })
      // As in TypeScript, `window` is the member here and not the browser global
      expect(await getMessages()).toEqual(['5'])
    },
  )

  test('rejects an enum whose members read browser globals', () => {
    const res = outlineFiles({
      'schema.ts': `enum Size {\n  Width = window.innerWidth,\n}\n${reporting('Size.Width')}`,
    })
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['DOM_GLOBAL_ACCESS'])
  })
})

describe('manifest', () => {
  test('keeps names that contain replacement patterns', {timeout: 30_000}, async () => {
    const {bundle, getMessages} = await buildForServer({
      'schema.ts': `const $$ = 'a'\nconst $1$$ = 'b'\n${reporting('$$ + $1$$')}`,
    })
    expect(bundle.validationManifest.entries[0].slicedDeclarations).toEqual(['$$', '$1$$'])
    expect(await getMessages()).toEqual(['ab'])
  })
})

describe('Bugbot regressions: primitive expressions, commented declarators, named schema exports', () => {
  test(
    'treats primitive expression initializers (arithmetic, template strings) as immutable in dropped code',
    {timeout: 30_000},
    async () => {
      const {getMessages} = await buildForServer({
        'schema.ts': `
          const base = 'tag'
          const MAX_SECONDS = 60 * 2
          const PREFIX = \`\${base}-\`
          if (typeof window !== 'undefined') {
            window.postMessage(MAX_SECONDS, PREFIX)
          }
          ${reporting('PREFIX + MAX_SECONDS')}
        `,
      })
      expect(await getMessages()).toEqual(['tag-120'])
    },
  )

  test(
    'preserves the separating comma when removing a middle declarator adjacent to comments',
    {timeout: 30_000},
    async () => {
      const source = `
        const a = 1,
          b = 2, /* keep, comma */
          c = 3
        export const schemaTypes = [
          {
            name: 'doc',
            type: 'document',
            fields: [
              {
                name: 'field0',
                type: 'string',
                validation: (rule: any) => rule.custom(() => String(b)),
              },
            ],
          },
        ]
        export const keptPair = a + c
      `
      const res = outlineFiles({'schema.ts': source})
      expect(res.diagnostics).toEqual([])
      expect(res.projectionDiagnostics).toEqual([])
      expect(res.studioCode).toContain('const a = 1, /* keep, comma */')
      expect(res.studioCode).toContain('c = 3')
      expect(res.validationOnlyCode).toContain('const a = 1, /* keep, comma */')
      expect(res.validationOnlyCode).toContain('c = 3')

      const {getMessages} = await buildForServer({'schema.ts': source})
      expect(await getMessages()).toEqual(['2'])
    },
  )

  test(
    'does not falsely flag a named schema export whose load-time helper runs in both bundles, while still flagging exported mutators',
    {timeout: 30_000},
    async () => {
      const {getMessages} = await buildForServer({
        'schema.ts': `
          const ALLOWED = ['a']
          const seedFieldType = () => {
            ALLOWED.push('b')
            return 'string'
          }
          export const articleType = {
            name: 'doc',
            type: 'document',
            fields: [
              {
                name: 'field0',
                type: seedFieldType(),
                validation: (rule: any) => rule.custom(() => ALLOWED.join(',')),
              },
            ],
          }
          export const schemaTypes = [articleType]
        `,
      })
      expect(await getMessages()).toEqual(['a,b'])

      const mutatorObjRes = outlineFiles({
        'schema.ts': `
          const ALLOWED = ['a']
          const add = (x: string) => ALLOWED.push(x)
          export const api = {add}
          export const schemaTypes = [
            {
              name: 'doc',
              type: 'document',
              fields: [
                {
                  name: 'field0',
                  type: 'string',
                  validation: (rule: any) => rule.custom(() => ALLOWED.join(',')),
                },
              ],
            },
          ]
        `,
      })
      expect(mutatorObjRes.projectionDiagnostics.map((d) => d.code)).toEqual([
        'MUTATED_OUTSIDE_VALIDATION',
      ])
    },
  )
})

describe('setup code that a shared constant depends on', () => {
  const FILES = {
    'settings.ts': `export const settings: any = {limit: 1, list: []}\n`,
    'configure.ts': `import {settings} from './settings'\nexport const configure = () => {\n  settings.limit = 10\n}\n`,
  }
  const IMPORTS = `import {settings} from './settings'\nimport {configure} from './configure'\n`
  const STATE = `const state = {limit: 1}\n`
  const OPAQUE = `import {opaque} from 'some-lib'\n`

  const outlineWithLimit = (code: string, source: string) =>
    outlineFiles({
      ...FILES,
      'schema.ts': `${code}\nconst DOUBLE = ${source}.limit * 2\n${reporting('DOUBLE')}`,
    })

  test.each([
    ['an aliased import', `${IMPORTS}const run = configure\nrun()`, 'settings'],
    ['an import in an object', `${IMPORTS}const api = {run: configure}\napi.run()`, 'settings'],
    ['an earlier initializer', `${IMPORTS}export const ready = configure()`, 'settings'],
    [
      'a constructor',
      `${STATE}class Setup {\n  constructor() {\n    state.limit = 10\n  }\n}\nnew Setup()`,
      'state',
    ],
    [
      'an inherited constructor',
      `${STATE}class Base {\n  constructor() {\n    state.limit = 10\n  }\n}\nclass Setup extends Base {}\nnew Setup()`,
      'state',
    ],
    [
      'a constructor argument',
      `${STATE}class Setup {\n  constructor(target: any) {\n    target.limit = 10\n  }\n}\nexport const ready = new Setup(state)`,
      'state',
    ],
    ['a package function', `${OPAQUE}${STATE}opaque(state)`, 'state'],
    [
      'a package function in an initializer',
      `${OPAQUE}${STATE}export const ready = opaque(state)`,
      'state',
    ],
    [
      'a package function called by a helper',
      `${OPAQUE}${STATE}const setUp = () => opaque(state)\nsetUp()`,
      'state',
    ],
    [
      'a helper called by an initializer',
      `${OPAQUE}${STATE}const setUp = () => opaque(state)\nexport const ready = setUp()`,
      'state',
    ],
    [
      'a constructor called by an initializer',
      `${OPAQUE}${STATE}class Setup {\n  constructor() {\n    opaque(state)\n  }\n}\nexport const ready = new Setup()`,
      'state',
    ],
    ['an import passed as a callback', `${IMPORTS}[1].forEach(configure)`, 'settings'],
    ['code that stores it elsewhere', `${STATE}Object(globalThis).state = state`, 'state'],
  ])('reports a constant that %s may have set up', (_name, code, source) => {
    const result = outlineWithLimit(code, source)
    expect(result.diagnostics.map((d) => [d.code, d.bindingName])).toEqual([
      ['IMPURE_MODULE_INITIALIZER', 'DOUBLE'],
    ])
  })

  test.each([
    ['logs it', `${STATE}console.log(state.limit)`, 'state'],
    [
      'passes a primitive to a package function',
      `${OPAQUE}const limit = 3\nexport const ready = opaque(limit)\nconst state = {limit}`,
      'state',
    ],
    ['branches on it', `${STATE}if (state.limit > 3) throw new Error('Too high')`, 'state'],
    [
      'constructs a class that only changes it later',
      `${STATE}class Setup {\n  apply() {\n    state.limit = 10\n  }\n}\nnew Setup()`,
      'state',
    ],
    [
      'maps an imported list',
      `${IMPORTS}export const names = settings.list.map((item: any) => item.name)`,
      'settings',
    ],
    [
      'creates a callback that calls an import',
      `${IMPORTS}export const field = {onChange: () => configure()}`,
      'settings',
    ],
    [
      'passes it to a schema helper',
      `import {defineField} from 'sanity'\n${STATE}export const field = defineField({options: {state}} as any)`,
      'state',
    ],
  ])('shares a constant when earlier code only %s', (_name, code, source) => {
    const result = outlineWithLimit(code, source)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })

  const outlineNames = (code: string) =>
    outlineModule('/virtual/schema.tsx', `${code}\n${reporting('names.join()')}`, {
      readFile: () => undefined,
    }).projectionDiagnostics.map((d) => d.code)

  test('reports package functions that receive a shared constant in removed code', () => {
    const names = `${OPAQUE}const names: string[] = []\n`
    expect(
      outlineNames(`${names}function MyInput() {\n  opaque(names)\n  return <input />\n}`),
    ).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
    expect(
      outlineNames(
        `${names}export const other = {name: 'other', type: 'document', fields: [], preview: {prepare: () => opaque(names)}}`,
      ),
    ).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
    expect(
      outlineNames(
        `import {useMemo} from 'react'\nconst names: string[] = []\nfunction MyInput() {\n  return <i>{useMemo(() => names.length, [names])}</i>\n}`,
      ),
    ).toEqual([])
  })

  test(
    'tells callbacks that run on load from functions a factory hands out',
    {timeout: 30_000},
    async () => {
      const code = `
      const names = ['a']
      const make = () => {
        ;['b'].forEach((name) => names.push(name))
        return {ok: true}
      }
      export const made = make()
    `
      const {getMessages} = await buildForServer({
        'schema.ts': `${code}\n${reporting('names.join()')}`,
      })
      expect(await getMessages()).toEqual(['a,b'])

      for (const body of [
        `['b'].map((name) => () => names.push(name))`,
        `{\n  const api: any = {}\n  api.add = (name: string) => names.push(name)\n  return api\n}`,
      ]) {
        expect(
          outlineNames(
            `const names = ['a']\nconst make = () => ${body}\nexport const made = make()`,
          ),
        ).toEqual(['MUTATED_OUTSIDE_VALIDATION'])
      }
    },
  )
})

describe('code outside the bundle that changes a shared constant', () => {
  const FILES = {
    'lists.ts': `
      export const add = (list: any[], item: string) => list.push(item)
      export const api = {add, count: (list: any[]) => list.length}
      export default api
      export const getAdd = () => add
      export class Adder {
        run(list: any[]) {
          list.push('x')
        }
      }
    `,
    'settings.ts': `export const settings = {limit: 1}\n`,
    'configure.ts': `import {settings} from './settings'\nexport const configure = () => {\n  settings.limit = 10\n}\n`,
    'registry.ts': `export const registry: any = {}\nexport const register = (run: any) => {\n  registry.run = run\n}\nexport const run = (fn: any) => fn()\nexport const push = Array.prototype.push\nexport const callOn = (fn: any, list: any) => fn.call(list, 'x')\n`,
    'barrel.ts': `export * from 'some-lib'\n`,
    'outer.ts': `export * from './barrel'\nexport * from './count'\n`,
    'count.ts': `export const count = (list: any[]) => list.length\n`,
    'base.ts': `export const Base = Object\nexport const Mirror = Reflect\nexport default Object\n`,
    'names.ts': `export const names: any[] = []\nexport const others: any[] = []\n`,
    'setup.ts': `import {names} from './names'\nnames.push('x')\n`,
    'preview.ts': `import './setup'\nexport const Preview = () => null\n`,
    'later.ts': `import {names} from './names'\nexport const Later = () => names.push('x')\n`,
    'others.ts': `import {others} from './names'\nothers.push('x')\nexport const Others = () => null\n`,
    'limit.ts': `export let limit = 1\nexport const raise = () => {\n  limit++\n}\n`,
    'ping.ts': `import {pong} from './pong'\nexport const ping = (list: any[], n: number) => (n ? pong(list, n - 1) : list.push(1))\n`,
    'pong.ts': `import {ping} from './ping'\nexport const pong = (list: any[], n: number) => ping(list, n)\n`,
  }
  const NAMES = `const names: string[] = []\n`

  const outlineChanges = (code: string, expression: string) => {
    const result = outlineFiles({...FILES, 'schema.ts': `${code}\n${reporting(expression)}`})
    expect(result.sites).toHaveLength(1)
    const found = [...result.diagnostics, ...result.projectionDiagnostics]
    return new Set(found.map((d) => `${d.code} ${d.bindingName}`))
  }

  test.each([
    [
      'assigning to it',
      `let limit = 1\nexport const reset = () => {\n  limit = 10\n}`,
      '(reset(), limit)',
      'limit',
    ],
    [
      'incrementing it',
      `let limit = 1\nexport function raise() {\n  limit++\n}`,
      '(raise(), limit)',
      'limit',
    ],
    [
      'an import that increments it',
      `import {limit, raise} from './limit'\nexport const change = () => raise()`,
      'limit',
      'limit',
    ],
    [
      'an aliased import',
      `import {add} from './lists'\n${NAMES}const run = add\nexport const change = () => run(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'a variable that gets an import later',
      `import {add} from './lists'\n${NAMES}let run: any\nrun = add\nexport const change = () => run(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'an import in an object',
      `import {add} from './lists'\n${NAMES}const own = {add}\nexport const change = () => own.add(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'an import stored on an object',
      `import {add} from './lists'\n${NAMES}const own: any = {}\nown.run = add\nexport const change = () => own.run(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'an import in an array',
      `import {add} from './lists'\n${NAMES}export const change = () => {\n  for (const run of [add]) run(names, 'x')\n}`,
      'names.join()',
      'names',
    ],
    [
      'an import passed to a function',
      `import {add} from './lists'\n${NAMES}const apply = (run: any) => run(names, 'x')\nexport const change = () => apply(add)`,
      'names.join()',
      'names',
    ],
    [
      'a method of an imported object',
      `import {api} from './lists'\n${NAMES}export const change = () => api.add(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'a method of a default import',
      `import lists from './lists'\n${NAMES}export const change = () => lists.add(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'a destructured method',
      `import {api} from './lists'\n${NAMES}const {add: run} = api\nexport const change = () => run(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'a computed method',
      `import {api} from './lists'\n${NAMES}export const change = (key: string) => (api as any)[key](names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'an import that a factory returns',
      `import {getAdd} from './lists'\n${NAMES}export const change = () => getAdd()(names, 'x')`,
      'names.join()',
      'names',
    ],
    [
      'imports that call each other',
      `import {ping} from './ping'\n${NAMES}export const change = () => ping(names, 3)`,
      'names.join()',
      'names',
    ],
    [
      'an import that changes a third module',
      `import {configure} from './configure'\nimport {settings} from './settings'\nexport const change = () => configure()`,
      'settings.limit',
      'settings',
    ],
    [
      'this in an object',
      `const state = {\n  names: [] as string[],\n  put(name: string) {\n    this.names.push(name)\n  },\n}\nexport const change = () => state.put('x')`,
      'state.names.join()',
      'state',
    ],
    [
      'this in a class',
      `class State {\n  names: string[] = []\n  put(name: string) {\n    this.names.push(name)\n  }\n}\nconst state = new State()\nexport const change = () => state.put('x')`,
      'state.names.join()',
      'state',
    ],
    [
      'a constructor argument kept in a base class',
      `${NAMES}class Base {\n  constructor(public list: string[]) {}\n}\nclass Adder extends Base {\n  put(name: string) {\n    this.list.push(name)\n  }\n}\nconst adder = new Adder(names)\nexport const change = () => adder.put('x')`,
      'names.join()',
      'names',
    ],
    [
      'an instance method',
      `${NAMES}class Adder {\n  run(list: string[]) {\n    list.push('x')\n  }\n}\nconst adder = new Adder()\nexport const change = () => adder.run(names)`,
      'names.join()',
      'names',
    ],
    [
      'a static method',
      `${NAMES}class Adder {\n  static run(list: string[]) {\n    list.push('x')\n  }\n}\nexport const change = () => Adder.run(names)`,
      'names.join()',
      'names',
    ],
    [
      'a method called through super',
      `${NAMES}class Base {\n  run(list: string[]) {\n    list.push('x')\n  }\n}\nclass Adder extends Base {\n  run(list: string[]) {\n    super.run(list)\n  }\n}\nconst adder = new Adder()\nexport const change = () => adder.run(names)`,
      'names.join()',
      'names',
    ],
    [
      'a method of an imported class',
      `import {Adder} from './lists'\n${NAMES}const adder = new Adder()\nexport const change = () => adder.run(names)`,
      'names.join()',
      'names',
    ],
    [
      'the initial value of a reducer',
      `const all: any = {}\nexport const change = (list: string[]) =>\n  list.reduce((result, item) => {\n    result[item] = 1\n    return result\n  }, all)`,
      'all.a',
      'all',
    ],
    [
      'a list in a map',
      `const lists = new Map<string, string[]>([['a', []]])\nexport const change = () => lists.get('a')?.push('x')`,
      'lists.size',
      'lists',
    ],
    [
      'a function that returns it',
      `${NAMES}const getNames = () => names\nexport const change = () => getNames().push('x')`,
      'names.join()',
      'names',
    ],
    [
      'a template tag',
      `${NAMES}const tag = (_: any, list: string[]) => list.push('x')\nexport const change = () => tag\`\${names}\``,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a returned object',
      `${NAMES}const wrap = () => ({names})\nexport const change = () => wrap().names.push('x')`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a returned array',
      `${NAMES}const wrap = () => [names]\nexport const change = () => wrap()[0].push('x')`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a variable with a returned object',
      `${NAMES}const wrap = () => ({names})\nexport const change = () => {\n  const w = wrap()\n  w.names.push('x')\n}`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a destructured returned object',
      `${NAMES}const wrap = () => ({names})\nexport const change = () => {\n  const {names: list} = wrap()\n  list.push('x')\n}`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through an object that wraps an argument',
      `${NAMES}const wrap = (list: any) => ({list})\nexport const change = () => wrap(names).list.push('x')`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through nested returned objects',
      `${NAMES}const wrap = () => ({names})\nconst outer = () => ({inner: wrap()})\nexport const change = () => outer().inner.names.push('x')`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a field of an instance',
      `${NAMES}class Store {\n  list = names\n}\nexport const change = () => new Store().list.push('x')`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a field set by the constructor',
      `${NAMES}class Store {\n  list: any\n  constructor() {\n    this.list = names\n  }\n}\nexport const change = () => {\n  const store = new Store()\n  store.list.push('x')\n}`,
      'names.join()',
      'names',
    ],
    [
      'pushing to it through a returned instance',
      `${NAMES}class Store {\n  list = names\n}\nconst make = () => new Store()\nexport const change = () => make().list.push('x')`,
      'names.join()',
      'names',
    ],
  ])('is reported for %s', (_name, code, expression, binding) => {
    expect(outlineChanges(code, expression)).toEqual(
      new Set([`MUTATED_OUTSIDE_VALIDATION ${binding}`]),
    )
  })

  test.each([
    ['only the callback calls it', `let limit = 1\nconst raise = () => ++limit`, 'raise()'],
    [
      'a copy is sorted',
      `${NAMES}export const getSorted = () => [...names].sort()`,
      'names.join()',
    ],
    [
      'a named copy is sorted',
      `${NAMES}export const getSorted = () => {\n  const copy = [...names]\n  copy.sort()\n  return copy\n}`,
      'names.join()',
    ],
    [
      'a reducer starts with a new object',
      `${NAMES}export const getIndex = () =>\n  names.reduce((all: any, name) => {\n    all[name] = 1\n    return all\n  }, {})`,
      'names.join()',
    ],
    [
      'a class only stores it',
      `${NAMES}export class Reader {\n  list: string[]\n  constructor(list: string[]) {\n    this.list = list\n  }\n}\nexport const reader = new Reader(names)`,
      'names.join()',
    ],
    [
      'an imported method only reads it',
      `import {api} from './lists'\n${NAMES}export const count = () => api.count(names)`,
      'names.join()',
    ],
    [
      'sorting a returned copy',
      `${NAMES}const copy = () => [...names]\nexport const change = () => copy().sort()`,
      'names.join()',
    ],
    [
      'pushing to a variable with a returned copy',
      `${NAMES}const copy = () => [...names]\nexport const change = () => {\n  const list = copy()\n  list.push('x')\n}`,
      'names.join()',
    ],
    [
      'changing another property of a returned object',
      `${NAMES}const wrap = () => ({names, count: 1})\nexport const change = () => {\n  wrap().count = 2\n}`,
      'names.join()',
    ],
  ])('is not reported when %s', (_name, code, expression) => {
    expect(outlineChanges(code, expression)).toEqual(new Set())
  })

  describe('in a stripped property', () => {
    const CLEAR_LIST = `const clear = (list: any[]) => list.splice(0)`
    const CONFIGURE = `import {configure} from 'some-lib'\n${NAMES}`

    // The rule only reads `names`, and code that other modules can call runs `call`
    const outlineExported = (setup: string, call: string) =>
      outlineChanges(`${NAMES}${setup}\nexport const run = () => ${call}`, 'names.join()')

    test.each([
      ['pushed to a list', `const lists: any[] = []\nlists.push(names)`, `lists[0].push('x')`],
      [
        'put first in a list',
        `const lists: any[] = []\nlists.unshift(names)`,
        `lists[0].push('x')`,
      ],
      [
        'spliced into a list',
        `const lists: any[] = []\nlists.splice(0, 0, names)`,
        `lists.at(0).push('x')`,
      ],
      [
        'pushed to a list by a helper',
        `const lists: any[] = []\nconst register = (list: any) => lists.push(list)\nregister(names)`,
        `lists[0].push('x')`,
      ],
      [
        'pushed to a list in an object',
        `const state: any = {lists: []}\nstate.lists.push(names)`,
        `state.lists[0].push('x')`,
      ],
      [
        'set in a map',
        `const lists = new Map<string, any>()\nlists.set('a', names)`,
        `lists.get('a').push('x')`,
      ],
      [
        'given to a new map',
        `const lists = new Map<string, any>([['a', names]])`,
        `lists.get('a').push('x')`,
      ],
      [
        'added to a set',
        `const lists = new Set<any>()\nlists.add(names)`,
        `lists.forEach((list) => list.push('x'))`,
      ],
      ['assigned to a member', `const state: any = {}\nstate.list = names`, `state.list.push('x')`],
      [
        'copied to a member',
        `const state: any = {}\nObject.assign(state, {list: names})`,
        `state.list.push('x')`,
      ],
    ])('is reported when it changes after it is %s', (_name, setup, call) => {
      expect(outlineExported(setup, call)).toEqual(new Set(['MUTATED_OUTSIDE_VALIDATION names']))
    })

    test.each([
      ['the list', `const lists: any[] = []\nlists.push(names)`, `lists.push('x')`],
      ['the map', `const lists = new Map<string, any>()\nlists.set('a', names)`, `lists.clear()`],
      [
        'the list in an object',
        `const state: any = {lists: []}\nstate.lists.push(names)`,
        `state.lists.push('x')`,
      ],
      ['a copy of it', `const lists: any[] = []\nlists.push([...names])`, `lists[0].push('x')`],
      [
        'a list of its length',
        `const log: any = {all: []}\nlog.all.push(names.length)`,
        `log.all.push(1)`,
      ],
    ])('stays shared when only %s that holds it changes', (_name, setup, call) => {
      expect(outlineExported(setup, call)).toEqual(new Set())
    })

    test.each([
      [
        'a list in an object',
        `const api: any = {hooks: []}\napi.hooks.push(clear)`,
        `api.hooks.forEach((hook: any) => hook(names))`,
      ],
      [
        'a list in an object, by index',
        `const api: any = {hooks: []}\napi.hooks.push(clear)`,
        `api.hooks[0](names)`,
      ],
      [
        'a map',
        `const hooks = new Map<string, any>()\nhooks.set('a', clear)`,
        `hooks.get('a')?.(names)`,
      ],
      ['a new map', `const hooks = new Map<string, any>([['a', clear]])`, `hooks.get('a')(names)`],
      ['a new set', `const hooks = new Set<any>([clear])`, `hooks.forEach((hook) => hook(names))`],
      [
        'a map in an object',
        `const api = {hooks: new Map<string, any>()}\napi.hooks.set('a', clear)`,
        `api.hooks.get('a')(names)`,
      ],
      [
        'a list in a class instance',
        `class Hooks {
          all: any[] = []
          on(hook: any) { this.all.push(hook) }
          run(list: any[]) { this.all.forEach((hook) => hook(list)) }
        }
        const hooks = new Hooks()
        hooks.on(clear)`,
        `hooks.run(names)`,
      ],
      [
        'an object, by Object.assign',
        `const api: any = {}\nObject.assign(api, {clear})`,
        `api.clear(names)`,
      ],
      [
        'an object, read by Object.values',
        `const api: any = {clear}`,
        `Object.values(api).forEach((hook: any) => hook(names))`,
      ],
    ])('is reported when a function that changes it is kept in %s', (_name, setup, call) => {
      expect(outlineExported(`${CLEAR_LIST}\n${setup}`, call)).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      ['an exported arrow function', `export const run = () => configure(names)`],
      ['an exported function', `export function run() {\n  configure(names)\n}`],
      ['a method of an exported object', `export const api = {run() { configure(names) }}`],
      ['a default export', `export default () => configure(names)`],
      [
        'a helper of an exported function',
        `const helper = () => configure(names)\nexport const run = () => helper()`,
      ],
    ])('is reported when %s hands it to a package', (_name, code) => {
      expect(outlineChanges(`${CONFIGURE}${code}`, 'names.join()')).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      ['loading the module', `export const ready = configure(names)`, 'names.join()'],
      ['a function that the rule calls', `export const has = () => configure(names)`, 'has()'],
      ['only its length', `export const run = () => configure(names.length)`, 'names.join()'],
    ])('stays shared when a package gets it from %s', (_name, code, expression) => {
      expect(outlineChanges(`${CONFIGURE}${code}`, expression)).toEqual(new Set())
    })

    const STATE = `const state: any = {limit: 1}\n`

    test.each([
      ['an array', `[state.limit] = [10]`],
      ['an object', `({limit: state.limit} = from)`],
      ['an object with a default', `({limit: state.limit = 3} = from)`],
      ['a nested pattern', `({all: [state.limit]} = from)`],
      ['the rest of an array', `[, ...state.limit] = from`],
      ['a loop', `for ([state.limit] of from) {}`],
    ])('is reported when %s is destructured into it', (_name, assignment) => {
      const code = `${STATE}export const run = (from: any) => { ${assignment} }`
      expect(outlineChanges(code, 'state.limit')).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION state']),
      )
    })

    test.each([
      ['a default', `let limit: any; [limit = state.limit] = from; return limit`],
      ['a key', `let limit: any; ({[state.limit]: limit} = from); return limit`],
      ['a value', `[from.limit] = [state.limit]`],
    ])('stays shared when destructuring only reads it as %s', (_name, assignment) => {
      const code = `${STATE}export const run = (from: any) => { ${assignment} }`
      expect(outlineChanges(code, 'state.limit')).toEqual(new Set())
    })

    test.each([
      ['changes it', `names.push('x')`, ['MUTATED_OUTSIDE_VALIDATION names']],
      ['only reads it', `names.join()`, []],
    ])('is checked when a removed import that imports it back %s', (_name, use, expected) => {
      const result = outlineFiles({
        'panel.ts': `import {names} from './schema'\n${use}\nexport const Panel = () => null\n`,
        'schema.ts': `import {Panel} from './panel'
export const names: any[] = []
export const schemaTypes = [{
  name: 'a',
  type: 'string',
  components: {preview: Panel},
  validation: (rule: any) => rule.custom((value: any) => value === names.join()),
}]`,
      })
      expect(result.sites).toHaveLength(1)
      const found = [...result.diagnostics, ...result.projectionDiagnostics]
      expect(found.map((d) => `${d.code} ${d.bindingName}`)).toEqual(expected)
    })

    // Neither has changed `names` when `total` is made
    test.each([
      ['a bound method', `names.push.bind(names)`],
      ['a function', `() => names.push('x')`],
    ])('can be read on load after %s is made that changes it', (_name, add) => {
      const code = `${NAMES}const api = {add: ${add}}
export const size = Object.keys(api).length
const total = names.length`
      expect(outlineChanges(code, 'total')).toEqual(new Set())
    })

    const outlinePreview = (code: string, call: string, expression = 'names.join()') => {
      const type = `{
        name: 'a',
        type: 'string',
        preview: {prepare: () => ${call}},
        validation: (rule: any) => rule.custom((value: any) => value === ${expression}),
      }`
      const files = {...FILES, 'schema.ts': `${NAMES}${code}\nexport const schemaTypes = [${type}]`}
      const result = outlineFiles(files)
      expect(result.sites).toHaveLength(1)
      const found = [...result.diagnostics, ...result.projectionDiagnostics]
      return found.map((d) => ({
        code: d.code,
        name: d.bindingName,
        isInPreview: d.message.includes('Studio-only schema property'),
      }))
    }

    const PUSH = `const push = (list: any[], item: any) => list.push(item)`
    const ADD = `const add = names.push.bind(names)`

    // The call is reported, and not only the `bind`, which may well stay in the bundle
    test.each([
      ['a bound method', ADD, `add('x')`],
      ['a bound argument', `${PUSH}\nconst add = push.bind(null, names)`, `add('x')`],
      [
        'an argument after a bound one',
        `const push = (item: any, list: any[]) => list.push(item)\nconst add = push.bind(null, 'x')`,
        `add(names)`,
      ],
      [
        'a function that is bound twice',
        `${PUSH}\nconst add = push.bind(null).bind(null, names)`,
        `add('x')`,
      ],
      [
        'a bound import',
        `import {add} from './lists'\nconst run = add.bind(null, names)`,
        `run('x')`,
      ],
      [
        'a bound `this`',
        `const api = {\n  add(this: any) {\n    this.push('x')\n  },\n}\nconst run = api.add.bind(names)`,
        `run()`,
      ],
      ['a bound `Object.assign`', `const set = Object.assign.bind(Object, names)`, `set(['x'])`],
      [
        'a bound package function',
        `import {fill} from 'some-lib'\nconst run = fill.bind(null, names)`,
        `run()`,
      ],
      [
        'an object with a bound method',
        `const api = {add: names.push.bind(names)}`,
        `api.add('x')`,
      ],
      ['a returned bound method', `const getAdd = () => names.push.bind(names)`, `getAdd()('x')`],
      ['a bound method used as a callback', ADD, `['x'].forEach(add)`],
      [
        'a bound method passed to a function',
        `${ADD}\nconst run = (fn: any) => fn('x')`,
        `run(add)`,
      ],
      ['`call` on a bound method', ADD, `add.call(null, 'x')`],
      ['`Reflect.apply`', '', `Reflect.apply(names.push, names, ['x'])`],
      ['a destructured method', `const {push} = Array.prototype`, `push.call(names, 'x')`],
      ['a destructured helper', `const {assign} = Object`, `assign(names, ['x'])`],
    ])('is reported for %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toContainEqual({
        code: 'MUTATED_OUTSIDE_VALIDATION',
        name: 'names',
        isInPreview: true,
      })
    })

    test.each([
      ['is exported', `export const add = names.push.bind(names)`],
      ['is exported in an object', `${ADD}\nexport const api = {add}`],
      ['is the default export', `export default names.push.bind(names)`],
      ['is called by an exported function', `${ADD}\nexport const change = () => add('x')`],
    ])('is reported when a bound method %s', (_name, code) => {
      expect(outlineChanges(`${NAMES}${code}`, 'names.join()')).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      ['only reads', `const has = names.includes.bind(names)`, `has('x')`],
      ['changes a copy', `const copy = [...names]\nconst add = copy.push.bind(copy)`, `add('x')`],
      [
        'only reads its last argument',
        `const push = (list: any[], other: any[]) => list.push(other.length)\nconst add = push.bind(null, [])`,
        `add(names)`,
      ],
      ['cannot be followed', `const add: any = run\nconst run: any = add`, `add('x')`],
    ])('is not reported for a bound function that %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toEqual([])
    })

    const API = `const api = {add: () => names.push('x'), count: () => names.length}`
    const JOIN = 'names.join()'

    test.each([
      ['the default export', `${API}\nexport default api`, JOIN],
      ['the default export under another name', `${API}\nexport {api as default}`, JOIN],
      ['exported under another name', `${API}\nexport const other = api`, JOIN],
      ['part of an exported object', `${API}\nexport const outer = {api}`, JOIN],
      ['destructured in an export', `${API}\nexport const {add} = api`, JOIN],
      ['read from it in an export', `${API}\nexport const run = api.add`, JOIN],
      ['read from it in the default export', `${API}\nexport default api.add`, JOIN],
      ['also used by the rule', `${API}\nexport default api`, `(api.add(), names.join())`],
    ])('is reported when an object with a mutating method is %s', (_name, code, expression) => {
      expect(outlineChanges(`${NAMES}${code}`, expression)).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      ['only another method is exported', `${API}\nexport const count = api.count`, JOIN],
      ['only the rule calls the method', API, `(api.add(), names.join())`],
      [
        'an exported constant changes it on load',
        `export const ready = names.push('x')`,
        `(ready, names.join())`,
      ],
      [
        'an exported constant calls a function on load',
        `export const ready = (() => names.push('x'))()`,
        `(ready, names.join())`,
      ],
      [
        'a constant that the rule does not use changes it on load',
        `export const ready = names.push('x')\nexport const getReady = () => ready`,
        JOIN,
      ],
    ])('is not reported when %s', (_name, code, expression) => {
      expect(outlineChanges(`${NAMES}${code}`, expression)).toEqual(new Set())
    })

    test.each([
      [
        'a function next to a value that is set on load',
        `export const ready = {count: names.push('x'), add: () => names.push('y')}`,
        `(ready.count, names.join())`,
      ],
      [
        'an instance field',
        `export class Store {\n  count = names.push('x')\n}`,
        `(new Store(), names.join())`,
      ],
    ])('is reported for %s of an export', (_name, code, expression) => {
      expect(outlineChanges(`${NAMES}${code}`, expression)).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    const ADD_NAME = `() => names.push('x')`
    const EXPORTED = `export const api: any = {}`

    test.each([
      ['assigned to a member of an exported object', `${EXPORTED}\napi.add = ${ADD_NAME}`],
      ['assigned to an exported variable', `export let add: any\nadd = ${ADD_NAME}`],
      ['assigned as part of an object', `${EXPORTED}\napi.tools = {add: ${ADD_NAME}}`],
      ['assigned by name', `const add = ${ADD_NAME}\n${EXPORTED}\napi.add = add`],
      ['assigned as a bound method', `${EXPORTED}\napi.add = names.push.bind(names)`],
      ['assigned to a prototype', `export class Api {}\n;(Api.prototype as any).add = ${ADD_NAME}`],
      ['assigned to a global object', `;(globalThis as any).add = ${ADD_NAME}`],
      ['assigned in a block', `${EXPORTED}\nif (names.length === 0) {\n  api.add = ${ADD_NAME}\n}`],
      [
        'assigned in a loop',
        `${EXPORTED}\n;['a'].forEach((key) => {\n  api[key] = ${ADD_NAME}\n})`,
      ],
      [
        'assigned in a function that runs on load',
        `${EXPORTED}\nconst setup = (target: any) => {\n  target.add = ${ADD_NAME}\n}\nsetup(api)`,
      ],
      [
        'assigned to an object that is exported under another name',
        `const api: any = {}\nconst alias = api\nalias.add = ${ADD_NAME}\nexport default api`,
      ],
      [
        'assigned to an object that an exported one gets later',
        `const inner: any = {}\ninner.add = ${ADD_NAME}\n${EXPORTED}\napi.inner = inner`,
      ],
      [
        'pushed to an exported list',
        `export const handlers: any[] = []\nhandlers.push(${ADD_NAME})`,
      ],
      [
        'pushed to an exported list by a helper',
        `export const handlers: any[] = []\nconst register = (run: any) => handlers.push(run)\nregister(${ADD_NAME})`,
      ],
      [
        'set in an exported map',
        `export const map = new Map<string, any>()\nmap.set('a', ${ADD_NAME})`,
      ],
      ['copied to an exported object', `${EXPORTED}\nObject.assign(api, {add: ${ADD_NAME}})`],
      [
        'defined on an exported object',
        `${EXPORTED}\nObject.defineProperty(api, 'add', {value: ${ADD_NAME}})`,
      ],
      [
        'assigned to an object of another module',
        `import {registry} from './registry'\nregistry.add = ${ADD_NAME}`,
      ],
      [
        'stored by a function of another module',
        `import {register} from './registry'\nregister(${ADD_NAME})`,
      ],
      ['handed to a package', `import {register} from 'some-lib'\nregister(${ADD_NAME})`],
    ])('is reported when top-level code has a function that is %s', (_name, code) => {
      expect(outlineChanges(`${NAMES}${code}`, JOIN)).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test('is reported when the object that gets the function is shared', () => {
      const code = `${NAMES}${EXPORTED}\napi.add = ${ADD_NAME}`
      expect(outlineChanges(code, `(api.add, names.join())`)).toContain(
        'MUTATED_OUTSIDE_VALIDATION names',
      )
    })

    test.each([
      ['stores a result', `${EXPORTED}\napi.count = names.push('x')`, JOIN],
      ['loops', `['a'].forEach((name) => {\n  names.push(name)\n})`, JOIN],
      [
        'stores what a loop returns',
        `${EXPORTED}\napi.all = ['a'].map((n) => names.push(n))`,
        JOIN,
      ],
      ['calls a function in place', `export let count = 0\ncount = (${ADD_NAME})()`, JOIN],
      ['runs a function through a helper', `const run = (fn: any) => fn()\nrun(${ADD_NAME})`, JOIN],
      [
        'runs a function through another module',
        `import {run} from './registry'\nrun(${ADD_NAME})`,
        JOIN,
      ],
      [
        'stores a function for the rule only',
        `const api: any = {}\napi.add = ${ADD_NAME}`,
        `(api.add(), names.join())`,
      ],
      ['stores a function that only reads', `${EXPORTED}\napi.count = () => names.length`, JOIN],
    ])('is not reported when top-level code %s', (_name, code, expression) => {
      expect(outlineChanges(`${NAMES}${code}`, expression)).toEqual(new Set())
    })

    const LATER = `let push: any\npush = names.push`
    const CALL = `push.call(names, 'x')`

    test.each([
      ['assigned later', LATER, CALL],
      ['assigned later and run by `Reflect.apply`', LATER, `Reflect.apply(push, names, ['x'])`],
      ['assigned later under another name', `${LATER}\nconst add = push`, `add.call(names, 'x')`],
      ['destructured later', `let push: any\n;({push} = names as any)`, CALL],
      ['destructured from a list', `const [push] = [names.push]`, CALL],
      ['destructured from a nested object', `const {list: {push}} = {list: names}`, CALL],
      ['chosen by a condition', `const push = names.length ? names.push : names.unshift`, CALL],
      ['a default argument', `const go = (push = names.push) => ${CALL}`, `go()`],
      ['an argument', `const go = (add: any) => add.call(names, 'x')`, `go(names.push)`],
      ['a callback', '', `['x'].forEach(names.push, names)`],
      ['returned by a function', `const getPush = () => names.push`, `getPush().call(names, 'x')`],
      ['kept under another name', `const api = {add: names.push}`, `api.add.call(names, 'x')`],
      ['imported', `import {push} from './registry'`, CALL],
      ['run by another module', `import {callOn} from './registry'`, `callOn(names.push, names)`],
      ['read with a constant key', `const key = 'push'`, `names[key]('x')`],
      [
        '`assign`, assigned later',
        `let assign: any\nassign = Object.assign`,
        `assign(names, ['x'])`,
      ],
      ['`assign` of a renamed `Object`', `const Base = Object`, `Base.assign(names, ['x'])`],
      [
        '`assign`, imported from a package',
        `import {assign} from 'lodash-es'`,
        `assign(names, ['x'])`,
      ],
      ['`Reflect.set`, assigned later', `let set: any\nset = Reflect.set`, `set(names, 0, 'x')`],
      [
        '`Reflect.apply`, destructured',
        `const {apply} = Reflect`,
        `apply(names.push, names, ['x'])`,
      ],
      [
        '`forEach`, assigned later',
        `const lists = [names]\nlet each: any\neach = lists.forEach`,
        `each.call(lists, (list: any) => list.push('x'))`,
      ],
    ])('is reported for a built-in method that is %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toContainEqual({
        code: 'MUTATED_OUTSIDE_VALIDATION',
        name: 'names',
        isInPreview: true,
      })
    })

    test.each([
      ['runs on another list', `${LATER}\nconst other: any[] = []`, `push.call(other, 'x')`],
      [
        'is bound to another list',
        `const other: any[] = []\nlet push: any\npush = names.push.bind(other)`,
        `push('x')`,
      ],
      ['only reads', `let slice: any\nslice = names.slice`, `slice.call(names)`],
      ['is never called', LATER, `push.length`],
      [
        'has the name of a declared one',
        `const {push} = {push: (list: any[]) => list.length}`,
        `push(names)`,
      ],
      ['changes a new object', `let assign: any\nassign = Object.assign`, `assign({}, names)`],
    ])('is not reported when a built-in method %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toEqual([])
    })

    const CLEAR = `const read = (list: any[]) => list.length\nconst clear = (list: any[]) => list.splice(0)`

    test.each([
      ['a package function behind `export *`', `import {fill} from './barrel'`, `fill(names)`],
      ['a package function behind two `export *`', `import {fill} from './outer'`, `fill(names)`],
      ['a function from an array', `${CLEAR}\nconst [, run] = [read, clear]`, `run(names)`],
      [
        'a function from a nested pattern',
        `${CLEAR}\nconst {a: {run}} = {a: {run: clear}}`,
        `run(names)`,
      ],
      [
        'a function from a parameter pattern',
        `${CLEAR}\nconst go = ({run}: any) => run(names)`,
        `go({run: clear})`,
      ],
      [
        'a function from an assigned pattern',
        `${CLEAR}\nlet run: any\n;[run] = [clear]`,
        `run(names)`,
      ],
      ['a default argument', `${CLEAR}\nconst go = (run = clear) => run(names)`, `go()`],
      [
        'a function from a pattern in a loop',
        `${CLEAR}\nconst go = () => {\n  for (const [run] of [[read], [clear]]) run(names)\n}`,
        `go()`,
      ],
      [
        'a stored function that runs later',
        `${CLEAR}\nconst handlers: any[] = []\nhandlers.push(clear)`,
        `handlers.forEach((run) => run(names))`,
      ],
      [
        'a method called `call`',
        `const api = {\n  call(list: any[]) {\n    list.push('x')\n  },\n}`,
        `api.call(names)`,
      ],
      [
        'a method called `bind`',
        `const api = {\n  bind(list: any[]) {\n    list.push('x')\n  },\n}`,
        `api.bind(names)`,
      ],
      [
        'a static method called `apply`',
        `class Api {\n  static apply(list: any[]) {\n    list.push('x')\n  }\n}`,
        `Api.apply(names)`,
      ],
      ['`assign` of a package', `import _ from 'lodash-es'`, `_.assign(names, ['x'])`],
    ])('is reported for %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toContainEqual({
        code: 'MUTATED_OUTSIDE_VALIDATION',
        name: 'names',
        isInPreview: true,
      })
    })

    test.each([
      [
        'another module behind `export *` has the function',
        `import {count} from './outer'`,
        `count(names)`,
      ],
      [
        'another item of an array changes it',
        `${CLEAR}\nconst [run] = [read, clear]`,
        `run(names)`,
      ],
      [
        'a function is only looked up',
        `const add = (list: any[]) => list.push('x')`,
        `names.includes(add as any)`,
      ],
      [
        'a method called `assign` only reads it',
        `const api = {assign: (list: any[]) => list.length}`,
        `api.assign(names)`,
      ],
    ])('is not reported when %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toEqual([])
    })

    const ADD_TO_THIS = `function add(this: any) {\n  this.push('x')\n}`

    test.each([
      ['`this` of a function run by `call`', ADD_TO_THIS, `add.call(names)`],
      ['`this` of a bound function', ADD_TO_THIS, `add.bind(names)()`],
      ['`this` of a callback', ADD_TO_THIS, `['a'].forEach(add, names)`],
      [
        'a function that declares the type of `this`',
        `function add(this: any, list: any[]) {\n  list.push('x')\n}`,
        `add(names)`,
      ],
      ['`Object` from another module', `import {Base} from './base'`, `Base.assign(names, ['x'])`],
      ['`Object` as a default export', `import Base from './base'`, `Base.assign(names, ['x'])`],
      [
        '`Object` in a namespace',
        `import * as base from './base'`,
        `base.Base.assign(names, ['x'])`,
      ],
      ['`Reflect` from another module', `import {Mirror} from './base'`, `Mirror.set(names, 0, 1)`],
      ['`Object`, assigned later', `let Base: any\nBase = Object`, `Base.assign(names, ['x'])`],
      ['`Object` as an argument', `const go = (o: any) => o.assign(names, ['x'])`, `go(Object)`],
      ['`Object` in an object', `const api = {Base: Object}`, `api.Base.assign(names, ['x'])`],
      [
        '`assign` from a nested pattern',
        `const {Base: {assign}} = {Base: Object}`,
        `assign(names, ['x'])`,
      ],
      ['`globalThis.Object`', '', `globalThis.Object.assign(names, ['x'])`],
      ['a callback of `Array.from`', '', `Array.from(names, (item: any) => (item.label = 'x'))`],
      [
        'a callback of a destructured `from`',
        `const {from} = Array`,
        `from(names, (item: any) => (item.label = 'x'))`,
      ],
      [
        'a callback of `Object.groupBy`',
        '',
        `Object.groupBy(names, (item: any) => (item.a = 'x'))`,
      ],
      [
        'a callback of a package',
        `import _ from 'lodash-es'`,
        `_.each(names, (item: any) => (item.label = 'x'))`,
      ],
      [
        'a callback of a named package function',
        `import {each} from 'lodash-es'`,
        `each(names, (item: any) => (item.label = 'x'))`,
      ],
      [
        'a callback of a global function',
        `const add = (list: any[]) => list.push('x')`,
        `setTimeout(add, 0, names)`,
      ],
    ])('is reported for a change by %s', (_name, code, call) => {
      expect(outlinePreview(code, call)).toContainEqual({
        code: 'MUTATED_OUTSIDE_VALIDATION',
        name: 'names',
        isInPreview: true,
      })
    })

    test.each([
      [
        '`this` is another list',
        `${ADD_TO_THIS}\nconst other: any[] = []`,
        `add.call(other, names)`,
      ],
      ['an imported `Object` only reads it', `import {Base} from './base'`, `Base.keys(names)`],
      [
        'a local variable is called `Object`',
        `const Object = {assign: (list: any[]) => list.length}`,
        `Object.assign(names)`,
      ],
      [
        'a callback of `Array.from` only reads it',
        '',
        `Array.from(names, (item: any) => item.label)`,
      ],
      [
        'a callback changes the accumulator',
        '',
        `names.reduce((all: any, item: any) => ((all[item] = 1), all), {})`,
      ],
      ['a global function gets a callback that reads it', '', `setTimeout(() => names.length, 0)`],
    ])('is not reported when %s and nothing changes', (_name, code, call) => {
      expect(outlinePreview(code, call)).toEqual([])
    })

    const ADD_TO_LIST = `function (this: any) {\n  this.list.push('x')\n}`

    test.each([
      ['a class field', `export class Store {\n  list = names\n  add = ${ADD_TO_LIST}\n}`],
      [
        'a static class field',
        `export class Store {\n  static list = names\n  static add = ${ADD_TO_LIST}\n}`,
      ],
      [
        'a field that the constructor sets',
        `export class Store {\n  list: any\n  add: any\n  constructor() {\n    this.list = names\n    this.add = ${ADD_TO_LIST}\n  }\n}`,
      ],
      ['an exported object', `export const api = {list: names, add: ${ADD_TO_LIST}}`],
      [
        'an exported object, added later',
        `export const api: any = {list: names}\napi.add = ${ADD_TO_LIST}`,
      ],
    ])('is reported for `this` in a function of %s', (_name, code) => {
      expect(outlineChanges(`${NAMES}${code}`, 'names.join()')).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      [
        'a class',
        `export class Store {\n  list: any[] = []\n  add = function (this: any) {\n    this.list.push(names.length)\n  }\n}`,
      ],
      ['an object', `const api: any = {list: []}\napi.add = ${ADD_TO_LIST}\nexport default api`],
    ])('is not reported when a function of %s changes its own list', (_name, code) => {
      expect(outlineChanges(`${NAMES}${code}`, 'names.join()')).toEqual(new Set())
    })

    const outlineImports = (imports: string, components: string, file = 'schema.ts') => {
      const code = `import {names} from './names'\n${imports}
export const schemaTypes = [{
  name: 'a',
  type: 'string',
  components: {${components}},
  validation: (rule) => rule.custom((value) => value === names.join()),
}]`
      const files = new Map(Object.entries(FILES))
      const readFile = (filePath: string) => files.get(path.relative('/virtual', filePath))
      const result = outlineModule(`/virtual/${file}`, code, {readFile})
      expect(result.sites).toHaveLength(1)
      const found = [...result.diagnostics, ...result.projectionDiagnostics]
      return new Set(found.map((d) => `${d.code} ${d.bindingName}`))
    }
    const PREVIEW = `import {Preview} from './preview'`

    test.each([
      ['is only used by a component', PREVIEW, 'preview: Preview', 'schema.ts'],
      ['is not used in a JavaScript file', PREVIEW, '', 'schema.js'],
    ])('is reported when an import that changes it %s', (_name, imports, components, file) => {
      expect(outlineImports(imports, components, file)).toEqual(
        new Set(['MUTATED_OUTSIDE_VALIDATION names']),
      )
    })

    test.each([
      ['stays for its side effects', `import './setup'`, ''],
      ['is loaded by both', `${PREVIEW}\nimport './setup'`, 'preview: Preview'],
      ['is dropped by TypeScript', PREVIEW, ''],
      ['only changes it later', `import {Later} from './later'`, 'preview: Later'],
      ['changes something else', `import {Others} from './others'`, 'preview: Others'],
    ])('is not reported when an import %s', (_name, imports, components) => {
      expect(outlineImports(imports, components)).toEqual(new Set())
    })

    test('is not reported when a bound method runs on load', () => {
      expect(outlineChanges(`${NAMES}${ADD}\nadd('x')`, 'names.join()')).toEqual(new Set())
    })
  })
})
