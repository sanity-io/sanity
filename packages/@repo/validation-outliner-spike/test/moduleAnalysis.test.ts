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
    ['a method of an object', `const o = {init: () => window.name}\no.init()`],
    [
      'a function declared inside the called function',
      `function boot() {\n  function read() {\n    return globalThis.document?.title\n  }\n  read()\n}\nboot()`,
    ],
    [
      'a local that shadows a safe module function',
      `function read() {\n  return 'safe'\n}\nfunction boot() {\n  const read = () => globalThis.document?.title\n  read()\n}\nboot()`,
    ],
    [
      'a local alias of a local function',
      `function boot() {\n  const read = () => globalThis.document?.title\n  const run = read\n  run()\n}\nboot()`,
    ],
    [
      'a method of a local object',
      `function boot() {\n  const o = {init: () => globalThis.document?.title}\n  o.init()\n}\nboot()`,
    ],
  ])('rejects a read in %s', (_name, code) => {
    const res = outlineHelper(code)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test.each([
    ['the browser branch', `const a = typeof window === 'undefined' ? 'x' : window.name`],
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
    [
      'a local that shadows a browser read',
      `function read() {\n  return window.name\n}\nfunction boot() {\n  function read() {\n    return 'safe'\n  }\n  read()\n}\nboot()`,
    ],
    [
      'a local function that is not called',
      `function boot() {\n  function read() {\n    return globalThis.document?.title\n  }\n}\nboot()`,
    ],
    [
      'a local function that returns before a browser read',
      `function boot() {\n  function read() {\n    if (typeof window === 'undefined') return\n    return document.title\n  }\n  read()\n}\nboot()`,
    ],
    [
      'a parameter that shadows a browser read',
      `function read() {\n  return window.name\n}\nfunction boot(read: () => string) {\n  return read()\n}\nboot(() => 'safe')`,
    ],
  ])('accepts a read in %s', (_name, code) => {
    const res = outlineHelper(code)
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('follows a local alias of an import', () => {
    const res = outlineFiles({
      'boot.ts': `export const run = () => window.name\n`,
      'helper.ts': `import {run} from './boot'\nfunction boot() {\n  const start = run\n  start()\n}\nboot()\n${HELPER}`,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    })
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
    expect(res.diagnostics[0].message).toContain(`'window'`)
  })

  test('does not follow an import that a local function shadows', () => {
    const res = outlineFiles({
      'boot.ts': `export const run = () => window.name\n`,
      'helper.ts': `import {run} from './boot'\nfunction boot() {\n  const run = () => 'safe'\n  run()\n}\nboot()\n${HELPER}`,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    })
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
    const getSetup = () => () => window.name
    getSetup()()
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
      'a shared helper changes it',
      `let count = 0
       const next = () => ++count
       next()`,
      'next()',
    ],
    [
      'an exported helper changes it',
      `const names: string[] = []
       export const register = (name: string) => names.push(name)`,
      `register('a') && names.join()`,
    ],
    [
      'other code reads what the callback changes',
      `const seen = new Set()
       export const getSeen = () => [...seen]`,
      'seen.add(value).size',
    ],
    ['it is exported and changed', `export const seen = new Set()`, 'seen.add(value).size'],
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
  ])('leaves the callback in place when %s', (_name, code, expression) => {
    const res = outlineFiles({'schema.ts': `${code}\n${reporting(expression)}`})
    expect(res.sites).toEqual([])
    expect(new Set(res.diagnostics.map((d) => d.code))).toEqual(
      new Set(['IMPURE_MODULE_INITIALIZER']),
    )
  })

  test.each([
    ['an existing variable', `let item: any\nfor (item of items) item.label = 'b'`],
    ['a destructured existing variable', `let meta: any\nfor ({meta} of items) meta.label = 'b'`],
    ['a property', `for (items[0].label of ['b']) {}`],
    ['a property by key', `for (items[0].label in {b: 1}) {}`],
  ])('leaves the callback in place when a loop assigns to %s', (_name, loop) => {
    const res = outlineFiles({
      'schema.ts': `
        const items: any[] = [{label: 'a', meta: {}}]
        export function rename() {
          ${loop}
        }
        ${reporting('items[0].label')}
      `,
    })
    expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_MODULE_INITIALIZER'])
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
    expect(res.sites).toHaveLength(2)
    expect(res.chunkCode?.match(/let cache/g)).toHaveLength(1)
  })

  test('keeps callbacks together when one of them cannot be outlined', () => {
    const res = outlineFiles({
      'schema.ts': `
        const seen = new Set()
        ${reporting('seen.add(value).size', 'seen.add(window.name).size', '1')}
      `,
    })
    // Only the third field is independent of the shared set
    expect(res.sites.map((site) => site.fieldPathHint)).toEqual(['doc.field2.validation'])
    expect(res.diagnostics.map((d) => d.code).toSorted()).toEqual([
      'DOM_GLOBAL_ACCESS',
      'IMPURE_MODULE_INITIALIZER',
    ])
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

  test('accepts a helper that takes currentUser as input', () => {
    const res = outlineWithHelper(
      `export const canEdit = (context: any) => {
         const {currentUser} = context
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
    [
      'destructures currentUser',
      `const helper = (_: any, {currentUser}: any) => currentUser?.role`,
    ],
    [
      'assigns context.currentUser to a local',
      `const helper = (_: any, context: any) => {
        const currentUser = context.currentUser
        return [1].some(() => currentUser?.role === 'admin')
      }`,
    ],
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
