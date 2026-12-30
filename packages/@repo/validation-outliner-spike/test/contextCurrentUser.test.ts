import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {Schema} from '@sanity/schema'
import {builtinTypes} from '@sanity/schema/_internal'
import {validateDocument} from '@sanity/validation'
import {afterEach, describe, expect, test} from 'vitest'

import {outlineModule} from '../src/outliner/outlineModule'
import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'
import {type ValidationManifest} from '../src/rolldown/plugin'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tempDirs: string[] = []

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix))
  tempDirs.push(dir)
  return dir
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    fs.rmSync(dir, {recursive: true, force: true})
  }
})

function outlineFiles(files: Record<string, string>, entry = 'schema.ts') {
  const root = '/virtual'
  return outlineModule(path.join(root, entry), files[entry], {
    readFile: (file) => files[path.relative(root, file)],
  })
}

function writeFiles(files: Record<string, string>, entry = 'schema.ts') {
  const dir = makeTempDir('outliner-current-user-')
  const schemaDir = path.join(dir, 'schema')
  fs.mkdirSync(schemaDir, {recursive: true})
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(schemaDir, rel)
    fs.mkdirSync(path.dirname(full), {recursive: true})
    fs.writeFileSync(full, content)
  }
  return {
    dir,
    build: {
      schemaEntry: path.join(schemaDir, entry),
      schemaRootDir: schemaDir,
      packageAnchorDir: PKG_DIR,
    },
  }
}

describe('context.currentUser refusal in validation rules and slug.isUnique', () => {
  test.each([
    [
      'context.currentUser in rule.custom',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => ctx.currentUser ? true : 'no')`,
    ],
    [
      'optional chaining context?.currentUser',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => ctx?.currentUser?.id ? true : 'no')`,
    ],
    [
      'context.currentUser on outer validation callback',
      `validation: (rule: any, ctx: any) => ctx.currentUser ? rule.required() : rule.optional()`,
    ],
    [
      "bracket access context['currentUser']",
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => ctx['currentUser'] ? true : 'no')`,
    ],
    [
      'template literal bracket access context[`currentUser`]',
      'validation: (rule: any) => rule.custom((v: any, ctx: any) => ctx[`currentUser`] ? true : "no")',
    ],
    [
      'const string key bracket access',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const key = 'currentUser'
        return ctx[key] ? true : 'no'
      })`,
    ],
    [
      'concatenated string key bracket access',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => ctx['current' + 'User'] ? true : 'no')`,
    ],
    [
      'parameter destructuring ({currentUser})',
      `validation: (rule: any) => rule.custom((v: any, {currentUser}: any) => currentUser ? true : 'no')`,
    ],
    [
      'renamed parameter destructuring ({currentUser: user})',
      `validation: (rule: any) => rule.custom((v: any, {currentUser: user}: any) => user ? true : 'no')`,
    ],
    [
      'computed parameter destructuring ({["currentUser"]: user})',
      `validation: (rule: any) => rule.custom((v: any, {['currentUser']: user}: any) => user ? true : 'no')`,
    ],
    [
      'body destructuring const {currentUser} = ctx',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const {currentUser: actor} = ctx
        return actor ? true : 'no'
      })`,
    ],
    [
      'assignment destructuring ({currentUser} = ctx)',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        let actor: any
        ;({currentUser: actor} = ctx)
        return actor ? true : 'no'
      })`,
    ],
    [
      'renamed binding and reassignment',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        let alias: any = null
        alias = ctx
        return alias.currentUser ? true : 'no'
      })`,
    ],
    [
      'object spread copy {...ctx}',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const copy = {...ctx}
        return copy.currentUser ? true : 'no'
      })`,
    ],
    [
      'rest destructuring {...rest} = ctx',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const {document: _doc, ...rest} = ctx
        return rest.currentUser ? true : 'no'
      })`,
    ],
    [
      'Object.assign copy into local object',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const copy: any = {}
        Object.assign(copy, ctx)
        return copy.currentUser ? true : 'no'
      })`,
    ],
    [
      'rest parameters (...args) => args[1].currentUser',
      `validation: (rule: any) => rule.custom((...args: any[]) => args[1].currentUser ? true : 'no')`,
    ],
    [
      'outer rest parameters (...args) => args[0].custom(...)',
      `validation: (...args: any[]) => args[0].custom((_v: any, c: any) => c.currentUser ? true : 'no')`,
    ],
    [
      'function arguments[1].currentUser',
      `validation: (rule: any) => rule.custom(function (_v: any) { return arguments[1].currentUser ? true : 'no' })`,
    ],
    [
      'wrapper object and array indirection',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const box = {nested: [ctx]}
        return box.nested[0].currentUser ? true : 'no'
      })`,
    ],
    [
      'for-of over array holding context',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        for (const item of [ctx]) {
          if (item.currentUser) return 'no'
        }
        return true
      })`,
    ],
    [
      'array .some callback over array holding context',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => [ctx].some((c) => c.currentUser) ? 'no' : true)`,
    ],
    [
      'nested closure capturing context and returning it',
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => {
        const getCtx = () => ctx
        return getCtx().currentUser ? true : 'no'
      })`,
    ],
    [
      "'currentUser' in ctx",
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => 'currentUser' in ctx ? true : 'no')`,
    ],
    [
      "Reflect.get(ctx, 'currentUser')",
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => Reflect.get(ctx, 'currentUser') ? true : 'no')`,
    ],
    [
      "Object.hasOwn(ctx, 'currentUser')",
      `validation: (rule: any) => rule.custom((v: any, ctx: any) => Object.hasOwn(ctx, 'currentUser') ? true : 'no')`,
    ],
  ])('flags %s with type and field path', (_label, propCode) => {
    const res = outlineFiles({
      'schema.ts': `
        export const schemaTypes = [
          {
            name: 'article',
            type: 'document',
            fields: [
              {
                name: 'secret',
                type: 'string',
                ${propCode},
              },
            ],
          },
        ]
      `,
    })
    expect(res.sites).toEqual([])
    expect(res.skippedSites.map((s) => s.fieldPathHint)).toEqual(['article.secret.validation'])
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(errors.length).toBeGreaterThanOrEqual(1)
    expect(errors.every((d) => d.code === 'CONTEXT_CURRENT_USER_ACCESS')).toBe(true)
    expect(errors[0].message).toContain('article.secret.validation')
    expect(res.chunkCode).toBeNull()
    expect(res.validationOnlyCode).not.toContain('currentUser')
    expect(res.studioCode).toContain('secret')
  })

  test('flags slug.options.isUnique reading currentUser (directly, via destructuring, and via helper)', () => {
    const res = outlineFiles({
      'helper.ts': `
        export function checkSlugUnique(_slug: string, ctx: any) {
          return Boolean(ctx['currentUser']?.roles?.includes('admin'))
        }
      `,
      'schema.ts': `
        import {checkSlugUnique} from './helper'
        export const schemaTypes = [
          {
            name: 'post',
            type: 'document',
            fields: [
              {
                name: 'slugA',
                type: 'slug',
                options: {
                  isUnique: (_slug: string, ctx: any) => Boolean(ctx.currentUser),
                },
              },
              {
                name: 'slugB',
                type: 'slug',
                options: {
                  isUnique: (_slug: string, {currentUser}: any) => Boolean(currentUser),
                },
              },
              {
                name: 'slugC',
                type: 'slug',
                options: {
                  isUnique: checkSlugUnique,
                },
              },
            ],
          },
        ]
      `,
    })
    expect(res.sites).toEqual([])
    expect(res.skippedSites.map((s) => s.fieldPathHint)).toEqual([
      'post.slugA.options.isUnique',
      'post.slugB.options.isUnique',
      'post.slugC.options.isUnique',
    ])
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(errors).toHaveLength(3)
    expect(errors.map((d) => d.code)).toEqual([
      'CONTEXT_CURRENT_USER_ACCESS',
      'CONTEXT_CURRENT_USER_ACCESS',
      'CONTEXT_CURRENT_USER_ACCESS',
    ])
    expect(errors[0].message).toContain('post.slugA.options.isUnique')
    expect(errors[1].message).toContain('post.slugB.options.isUnique')
    expect(errors[2].message).toContain('post.slugC.options.isUnique')
    expect(res.validationOnlyCode).not.toContain('isUnique')
  })

  test('follows helpers receiving context across local functions, object methods, call/apply/bind, and cross-file re-exports', () => {
    const res = outlineFiles({
      'leaf.ts': `
        export function hasAdminRole(ctx: any) {
          const {currentUser} = ctx
          return Boolean(currentUser?.roles?.some((r: any) => r.name === 'administrator'))
        }
      `,
      'barrel.ts': `export {hasAdminRole as checkAdmin} from './leaf'\n`,
      'objHelper.ts': `
        import {checkAdmin} from './barrel'
        export default {
          verify(ctx: any) {
            return checkAdmin(ctx)
          },
        }
      `,
      'schema.ts': `
        import objHelper from './objHelper'
        const identity = (c: any) => c
        const localWrap = (c: any) => objHelper.verify(identity(c))
        const validateCustom = (_v: any, ctx: any) => (localWrap.call(null, ctx) ? true : 'denied')
        export const schemaTypes = [
          {
            name: 'doc',
            type: 'document',
            fields: [
              {
                name: 'byCustomRef',
                type: 'string',
                validation: (rule: any) => rule.custom(validateCustom),
              },
              {
                name: 'byApply',
                type: 'string',
                validation: (rule: any) =>
                  rule.custom((_v: any, ctx: any) => (localWrap.apply(null, [ctx]) ? true : 'no')),
              },
              {
                name: 'byBind',
                type: 'string',
                validation: (rule: any) =>
                  rule.custom((_v: any, ctx: any) => {
                    const bound = localWrap.bind(null, ctx)
                    return bound() ? true : 'no'
                  }),
              },
            ],
          },
        ]
      `,
    })
    expect(res.sites).toEqual([])
    expect(res.skippedSites.map((s) => s.fieldPathHint)).toEqual([
      'doc.byCustomRef.validation',
      'doc.byApply.validation',
      'doc.byBind.validation',
    ])
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(errors).toHaveLength(3)
    expect(errors.every((d) => d.code === 'CONTEXT_CURRENT_USER_ACCESS')).toBe(true)
  })
})

describe('context.currentUser refusal in hidden callbacks', () => {
  test.each([
    ['destructured currentUser', `hidden: ({currentUser}: any) => !currentUser`],
    ['ctx.currentUser', `hidden: (ctx: any) => !ctx.currentUser?.roles?.length`],
    ["ctx['currentUser']", `hidden: (ctx: any) => !ctx['currentUser']`],
    ['renamed binding', `hidden: (ctx: any) => { const c = ctx; return !c.currentUser }`],
    ['local helper passed hidden context', `hidden: (ctx: any) => isHiddenForUser(ctx)`],
    ['direct imported helper', `hidden: importedHidden`],
    ['context escape to external function', `hidden: (ctx: any) => externalCheck(ctx)`],
    ['opaque external hidden callback', `hidden: externalHidden`],
  ])('flags field hidden callback using %s with type and field path', (_label, propCode) => {
    const res = outlineFiles({
      'hiddenHelper.ts': `
        export function importedHidden(ctx: any) {
          return !ctx.currentUser?.roles?.some((r: any) => r.name === 'administrator')
        }
      `,
      'schema.ts': `
        import {externalCheck, externalHidden} from 'external-helper-pkg'
        import {importedHidden} from './hiddenHelper'
        const isHiddenForUser = (c: any) => !c.currentUser
        export const schemaTypes = [
          {
            name: 'settings',
            type: 'document',
            fields: [
              {
                name: 'adminPanel',
                type: 'object',
                fields: [
                  {
                    name: 'secretKey',
                    type: 'string',
                    ${propCode},
                    validation: (rule: any) => rule.required(),
                  },
                ],
              },
            ],
          },
        ]
      `,
    })
    expect(res.projectionDiagnostics).toHaveLength(1)
    expect(res.projectionDiagnostics[0]).toMatchObject({
      code: 'IMPURE_HIDDEN_CALLBACK',
      severity: 'error',
      bindingName: 'settings.adminPanel.secretKey.hidden',
    })
    expect(res.projectionDiagnostics[0].message).toContain('settings.adminPanel.secretKey.hidden')
    expect(res.validationOnlyCode).not.toContain('hidden')
    expect(res.studioCode).toContain('hidden')
  })

  test('allows safe hidden callbacks and Studio-only UI hidden props (groups, fieldsets, readOnly)', () => {
    const res = outlineFiles({
      'schema.ts': `
        const isArchived = ({document}: any) => document?.status === 'archived'
        export const schemaTypes = [
          {
            name: 'article',
            type: 'document',
            groups: [
              {name: 'admin', hidden: ({currentUser}: any) => !currentUser},
            ],
            fieldsets: [
              {name: 'advanced', hidden: ({currentUser}: any) => !currentUser},
            ],
            fields: [
              {
                name: 'title',
                type: 'string',
                readOnly: ({currentUser}: any) => !currentUser,
                hidden: ({document, parent, value}: any) => !document?.enabled && !parent && !value,
              },
              {
                name: 'note',
                type: 'string',
                hidden: isArchived,
              },
              {
                name: 'flag',
                type: 'boolean',
                hidden: false,
              },
            ],
          },
        ]
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.projectionDiagnostics).toEqual([])
  })
})

const expectRefused = (result: ReturnType<typeof outlineFiles>) => {
  expect(result.sites).toEqual([])
  const errors = result.diagnostics.filter((d) => d.severity === 'error')
  expect(errors.length).toBeGreaterThan(0)
  expect(new Set(errors.map((d) => d.code))).toEqual(new Set(['CONTEXT_CURRENT_USER_ACCESS']))
}

describe('content called currentUser in the value of a hidden callback', () => {
  const outlineHidden = (hidden: string) =>
    outlineFiles({
      'schema.ts': `
        const readValue = (context: any) => context.value?.currentUser === 'x'
        const readDestructured = ({value}: any) => value?.currentUser === 'x'
        export const schemaTypes = [{
          name: 'article',
          type: 'document',
          fields: [{name: 'secret', type: 'object', hidden: ${hidden}}],
        }]`,
    })

  test.each([
    ['destructured', `(ctx: any) => { const {value} = ctx; return !!value?.currentUser }`],
    [
      'destructured deeply',
      `(ctx: any) => { const {value: {currentUser}} = ctx; return !!currentUser }`,
    ],
    ['renamed', `(ctx: any) => { const {value: content} = ctx; return !!content?.currentUser }`],
    [
      'read from a second name',
      `(ctx: any) => { const same = ctx; return !!same.value?.currentUser }`,
    ],
    [
      'destructured from a second name',
      `(ctx: any) => { const same = ctx; const {value} = same; return !!value?.currentUser }`,
    ],
    ['destructured from a parameter with a default', `({value}: any = {}) => !!value?.currentUser`],
    ['read by a helper', `(ctx: any) => readValue(ctx)`],
    ['destructured by a helper', `(ctx: any) => readDestructured(ctx)`],
    [
      'read by a local function',
      `(ctx: any) => { const read = (it: any) => it.value?.currentUser; return !!read(ctx) }`,
    ],
  ])('accepts a value that is %s', (_label, hidden) => {
    const res = outlineHidden(hidden)
    expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
  })

  test.each([
    ['of another object', `() => { const {value} = JSON.parse('{}'); return !!value.currentUser }`],
    [
      'of a reassigned variable',
      `(ctx: any) => { let it = ctx; it = JSON.parse('{}'); return !!it.value.currentUser }`,
    ],
    [
      'given to a helper that also gets another object',
      `(ctx: any) => readValue(ctx) || readValue(JSON.parse('{}'))`,
    ],
  ])('refuses a value %s', (_label, hidden) => {
    const res = outlineHidden(hidden)
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['IMPURE_HIDDEN_CALLBACK'])
  })
})

describe('context escapes to unanalyzable code (fail-closed)', () => {
  test.each([
    [
      'external package helper passed context',
      `import {checkContext} from 'some-validator-pkg'`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => checkContext(ctx))`,
    ],
    [
      'external callback passed directly to rule.custom',
      `import {customValidator} from 'some-validator-pkg'`,
      `validation: (rule: any) => rule.custom(customValidator)`,
    ],
    [
      'external validator passed directly to validation',
      `import {fieldValidator} from 'some-validator-pkg'`,
      `validation: fieldValidator`,
    ],
    [
      'dynamic property access ctx[key]',
      `const getKey = () => Math.random() > 0.5 ? 'document' : 'currentUser'`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => ctx[getKey()] ? true : 'no')`,
    ],
    [
      'Object.keys(ctx)',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => Object.keys(ctx).length > 0)`,
    ],
    [
      'JSON.stringify(ctx)',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => JSON.stringify(ctx).length > 0)`,
    ],
    [
      'for...in over ctx',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => {
        for (const k in ctx) { if (k === 'x') return 'no' }
        return true
      })`,
    ],
    [
      'new ExternalClass(ctx)',
      `import {ContextChecker} from 'some-validator-pkg'`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => new ContextChecker(ctx).ok())`,
    ],
    [
      'storing context into outer variable',
      `let saved: any = null`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { saved = ctx; return true })`,
    ],
    [
      'storing context in a member by array destructuring',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const box: any = {}; [box.saved] = [ctx]; return box.saved.currentUser ? true : 'no' })`,
    ],
    [
      'storing context in a member by object destructuring',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const box: any = {}; ({a: box.saved} = {a: ctx}); return box.saved.currentUser ? true : 'no' })`,
    ],
    [
      'copying context to a member',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const box: any = {}; ({...box.saved} = ctx); return box.saved.currentUser ? true : 'no' })`,
    ],
    [
      'storing context in a member by a loop',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const box: any = {}; for (box.saved of [ctx]) {} return box.saved.currentUser ? true : 'no' })`,
    ],
    [
      'destructuring context into an outer variable',
      `let saved: any = null`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { ({a: saved} = {a: ctx}); return true })`,
    ],
    [
      'storing context into an outer variable by a loop',
      `let saved: any = null`,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => { for (saved of [ctx]) {} return true })`,
    ],
    [
      'returning context from top-level callback',
      ``,
      `validation: (rule: any) => rule.custom((_v: any, ctx: any) => ctx)`,
    ],
  ])('refuses %s instead of treating it as safe', (_label, header, propCode) => {
    const res = outlineFiles({
      'schema.ts': `
        ${header}
        export const schemaTypes = [
          {
            name: 'doc',
            type: 'document',
            fields: [{name: 'field', type: 'string', ${propCode}}],
          },
        ]
      `,
    })
    expect(res.sites).toEqual([])
    const errors = res.diagnostics.filter((d) => d.severity === 'error')
    expect(errors.length).toBeGreaterThanOrEqual(1)
    expect(errors.some((d) => d.code === 'CONTEXT_CURRENT_USER_ACCESS')).toBe(true)
    expect(res.validationOnlyCode).not.toContain('validation:')
  })

  // `ctx[key()]` never spells `currentUser`, so only following the context finds the read
  const outlineCallback = (callback: string) =>
    outlineFiles({
      'schema.ts': `import {external} from 'some-validator-pkg'
        const key = () => ['current', 'User'].join('')
        const read = (value: any) => value[key()]
        const tag = (_strings: any, value: any) => value[key()]
        const tagDocument = (_strings: any, value: any) => value.document
        const withDefault = (value: any, user: any = value[key()]) => user
        const callIt = (get: any) => get()[key()]
        const makeBox = (it: any) => ({it, get() { return this.it }})
        const same = (it: any, _other?: any) => it
        const inList = (it: any) => [it]
        const readSecond = (_first: any, it: any) => it[key()]
        const readThird = (_first: any, _second: any, it: any) => it[key()]
        const bindTo = (it: any) => same.bind(null, it)
        const getDocument = (it: any) => it.document
        const getSecondDocument = (_first: any, it: any) => it.document
        const makeCheck = (min: number) => (it: any) => it.document.count > min
        const again = (it: any, n: number): any => (n ? again(it, n - 1) : it)
        const documentAgain = (it: any, n: number): any => (n ? documentAgain(it, n - 1) : it.document)
        const readAgain = (it: any, n: number): any => {
          if (!n) return it
          const back = readAgain(it, n - 1)
          return {value: back[key()]}
        }
        const even = (it: any, n: number): any => (n ? odd(it, n - 1) : it)
        const odd = (it: any, n: number): any => {
          const back = even(it, n - 1)
          return back[key()]
        }
        const grow = (it: any, n: number): any => {
          if (!n) return [it]
          const list = grow(it, n - 1)
          return [...list, list[0][key()]]
        }
        const flip = (list: any[]) => list.reverse()
        const wrap = (it: any, _other?: any) => ({inner: it})
        const bindWrap = (it: any) => wrap.bind(null, it)
        const makeWrap = (it: any) => () => ({inner: it})
        const makeWith = (it: any, get: any) => ({it, get})
        const addTo = (it: any, get: any) => { const box: any = {it}; box.get = get; return box.get() }
        const copyWith = (context: any, get: any) => ({...context, get}).get()
        const put = (target: any, it: any) => { target.it = it }
        export const schemaTypes = [{
          name: 'a',
          type: 'string',
          validation: (rule: any) => rule.custom(${callback}),
        }]`,
    })

  test.each([
    ['reads it by a dynamic key', `(_v: any, ctx: any, user: any = ctx[key()]) => !!user`],
    ['passes it to a helper', `(_v: any, ctx: any, user: any = read(ctx)) => !!user`],
    ['passes it to a package', `(_v: any, ctx: any, user: any = external(ctx)) => !!user`],
    ['keeps it', `(_v: any, ctx: any, copy: any = ctx) => !!copy[key()]`],
    ['is nested', `(_v: any, ctx: any, {user = ctx[key()]}: any = {}) => !!user`],
    ['is in a helper', `(_v: any, ctx: any) => !!withDefault(ctx)`],
    [
      'is in a local function',
      `(_v: any, ctx: any) => { const get = (copy: any = ctx) => copy[key()]; return !!get() }`,
    ],
    [
      'is in a destructured variable',
      `(_v: any, ctx: any) => { const {copy = ctx}: any = {}; return !!copy[key()] }`,
    ],
  ])('refuses the context in a default value that %s', (_label, callback) => {
    expectRefused(outlineCallback(callback))
  })

  test.each([
    ['a tagged template', '(_v: any, ctx: any) => !!tag`a${ctx}`'],
    ['a tagged template of a package', '(_v: any, ctx: any) => !!external`a${ctx}`'],
    ['a function given to a package', `(_v: any, ctx: any) => !!external(() => ctx)`],
    [
      'a named function given to a package',
      `(_v: any, ctx: any) => { function get() { return ctx } return !!external(get) }`,
    ],
    ['a function given to a helper', `(_v: any, ctx: any) => !!callIt(() => ctx)`],
    [
      'a getter',
      `(_v: any, ctx: any) => { const box: any = {get it() { return ctx }}; return !!box.it[key()] }`,
    ],
    [
      'a class field',
      `(_v: any, ctx: any) => { class Box { it: any = ctx } return !!new Box().it[key()] }`,
    ],
    [
      'a class method',
      `(_v: any, ctx: any) => { class Box { it(): any { return ctx } } return !!new Box().it()[key()] }`,
    ],
    [
      'an iterator',
      `(_v: any, ctx: any) => { function* all(): any { yield ctx } for (const it of all()) return !!it[key()]; return true }`,
    ],
    [
      'an error',
      `(_v: any, ctx: any) => { try { throw ctx } catch (error: any) { return !!error[key()] } }`,
    ],
  ])('refuses the context handed out by %s', (_label, callback) => {
    expectRefused(outlineCallback(callback))
  })

  test.each([
    ['a default value', `(_v: any, ctx: any, doc: any = ctx.document) => !!doc`],
    [
      'a default value that keeps the context',
      `(_v: any, ctx: any, copy: any = ctx) => !!copy.document`,
    ],
    ['a tagged template', '(_v: any, ctx: any) => !!tagDocument`a${ctx}`'],
    ['a function given to a package', `(_v: any, ctx: any) => !!external(() => ctx.document)`],
    [
      'a local function',
      `(_v: any, ctx: any) => { const get = () => ctx; return !!get().document }`,
    ],
    [
      'a class',
      `(_v: any, ctx: any) => { class Box { it() { return ctx.document } } return !!new Box().it() }`,
    ],
    [
      'an iterator',
      `(_v: any, ctx: any) => { function* all() { yield ctx.document } for (const it of all()) return !!it; return true }`,
    ],
    [
      'a promise',
      `(_v: any, ctx: any) => ctx.getClient({}).fetch('*').then((ids: any) => ids.includes(ctx.document._id))`,
    ],
  ])('accepts reading the document through %s', (_label, callback) => {
    const res = outlineCallback(callback)
    expect(res.sites).toHaveLength(1)
    expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
  })

  test.each([
    [
      'functions that call each other',
      `(_v: any, ctx: any) => {
        const f: any = (n: any) => g(n)
        const g: any = (n: any) => (n ? f(n - 1) : ctx)
        return !!f(2)[key()]
      }`,
    ],
    [
      'a function that reads arguments',
      `function () { const get = () => arguments[1]; return !!get()[key()] }`,
    ],
    [
      'more variables than the analysis follows',
      `(_v: any, ctx: any) => {
        let ${Array.from({length: 20}, (_, i) => `v${i}: any`).join(', ')}
        for (let i = 0; i < 30; i++) {
          ${Array.from({length: 19}, (_, i) => `v${i} = v${i + 1}`).join('; ')}
          v19 = ctx
        }
        return !!v0[key()]
      }`,
    ],
  ])('refuses the context after it went through %s', (_label, callback) => {
    expectRefused(outlineCallback(callback))
  })

  test.each([
    ['a method', `const box: any = {it: ctx, get() { return this.it }}; return !!box.get()[key()]`],
    [
      'a getter',
      `const box: any = {it: ctx, get user() { return this.it[key()] }}; return !!box.user`,
    ],
    [
      'an arrow function in a method',
      `const box: any = {it: ctx, get() { return (() => this.it)() }}; return !!box.get()[key()]`,
    ],
    [
      'a function declared before',
      `function get(this: any) { return this.it } const box: any = {it: ctx, get}; return !!box.get()[key()]`,
    ],
    [
      'an object that gets the context later',
      `const box: any = {get() { return this.it }}; box.it = ctx; return !!box.get()[key()]`,
    ],
    [
      'an object that gets the method later',
      `const box: any = {it: ctx}; box.get = function () { return this.it }; return !!box.get()[key()]`,
    ],
    [
      'Object.assign',
      `const box: any = Object.assign({get() { return this.it }}, {it: ctx}); return !!box.get()[key()]`,
    ],
    [
      'a spread object',
      `const methods = {get(this: any) { return this.it }}; const box: any = {...methods, it: ctx}; return !!box.get()[key()]`,
    ],
    [
      'a copy of the context',
      `const copy: any = {...ctx, get() { return this[key()] }}; return !!copy.get()`,
    ],
    ['a package function', `const box: any = {it: ctx, get: external}; return !!box.get()`],
    [
      'a method given to a helper',
      `return !!makeWith(ctx, function (this: any) { return this.it }).get()[key()]`,
    ],
    [
      'a method that a helper adds later',
      `return !!addTo(ctx, function (this: any) { return this.it[key()] })`,
    ],
    [
      'a method that a helper adds to a copy',
      `return !!copyWith(ctx, function (this: any) { return this[key()] })`,
    ],
    [
      'a tag given to a helper',
      'return !!makeWith(ctx, function (this: any) { return this.it[key()] }).get`a`',
    ],
    ['a method with an unknown name', `const box: any = {it: ctx, ..._v}; return !!box[key()]()`],
    [
      'the promise of an async function',
      `const load = async () => ctx; return load().then((it: any) => !!it[key()])`,
    ],
    ['an object from a helper', `return !!makeBox(ctx).get()[key()]`],
  ])('refuses the context in an object that is read through this by %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    [
      'a second name',
      `const box: any = {}; const same = box; same.it = ctx; return !!external(box)`,
    ],
    ['a helper', `const box: any = {}; put(box, ctx); return !!external(box)`],
    [
      'a local function',
      `const box: any = {}; const fill = (target: any) => { target.it = ctx }; fill(box); return !!external(box)`,
    ],
  ])('refuses the context stored in an object through %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    [
      'this, when the object only holds the document',
      `const box: any = {doc: ctx.document, get() { return this.doc }}; return !!box.get()`,
    ],
    [
      'a method with arguments',
      `const box: any = {ctx, isOk: (it: any) => !!it}; return box.isOk(box.ctx.document)`,
    ],
    [
      'a client',
      `const box: any = {ctx}; return box.ctx.getClient({}).fetch('*').then((ids: any) => !!ids)`,
    ],
    [
      'list methods',
      `const list: any = [ctx]; return list.includes(_v) || list.map((it: any) => it.document).join('') === ''`,
    ],
    [
      'a value next to it',
      `const box: any = {ctx, value: _v}; return box.value.trim() !== box.ctx.document.title`,
    ],
    [
      'a method without this',
      `const box: any = {it: ctx, get() { return ctx.document }}; return !!box.get()`,
    ],
    [
      'a second name',
      `const box: any = {}; const same = box; same.it = ctx; return !!box.it.document`,
    ],
  ])('accepts reading the document from an object through %s', (_label, body) => {
    const res = outlineCallback(`(_v: any, ctx: any) => { ${body} }`)
    expect(res.sites).toHaveLength(1)
    expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
  })

  test.each([
    ['returns it', `const get = same.bind(null, ctx); return !!get()[key()]`],
    [
      'returns it from a local function',
      `const own = (it: any) => it; const get = own.bind(null, ctx); return !!get()[key()]`,
    ],
    ['returns it in a list', `const get = inList.bind(null, ctx); return !!get()[0][key()]`],
    [
      'returns it next to another argument',
      `const get = same.bind(null, ctx); return !!get(ctx.document)[key()]`,
    ],
    ['gets it after a bound argument', `const get = readSecond.bind(null, _v); return !!get(ctx)`],
    [
      'gets it after two bound arguments',
      `const get = readThird.bind(null, _v).bind(null, _v); return !!get(ctx)`,
    ],
    ['is made by a helper', `return !!bindTo(ctx)()[key()]`],
    ['is given to a package', `return !!external(same.bind(null, ctx))`],
    ['gets unknown arguments', `const get = readSecond.bind(null, ..._v); return !!get(ctx)`],
  ])('refuses the context when a bound function %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test('refuses a bound callback that reads the context', () => {
    expectRefused(outlineCallback(`readThird.bind(null, 'option')`))
  })

  test.each([
    ['hasOwnProperty with a dynamic key', `return ctx.hasOwnProperty(key())`],
    ['propertyIsEnumerable with a dynamic key', `return ctx.propertyIsEnumerable(key())`],
    ['hasOwnProperty', `return ctx.hasOwnProperty('currentUser')`],
    [
      'a borrowed propertyIsEnumerable',
      `return Object.prototype.propertyIsEnumerable.call(ctx, key())`,
    ],
    ['an optional call', `return ctx.hasOwnProperty?.(key())`],
    ['valueOf', `return !!ctx.valueOf()[key()]`],
  ])('refuses checking for the user with %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    ['is read by index', `const list = [..._v, ctx]; return !!list[2][key()]`],
    ['is destructured', `const [, , it] = [..._v, ctx]; return !!it[key()]`],
    [
      'is destructured in a wrapper',
      `const [, , it] = [..._v, {inner: ctx}]; return !!it.inner[key()]`,
    ],
    ['is passed on', `return !!read(...[..._v, ctx])`],
    ['is reversed', `const list = [ctx, _v]; list.reverse(); return !!list[1][key()]`],
    [
      'is moved by unshift',
      `const list = [ctx]; const other = list; other.unshift(_v); return !!list[1][key()]`,
    ],
    [
      'is reversed in an object',
      `const box = {list: [ctx, _v]}; box.list.reverse(); return !!box.list[1][key()]`,
    ],
    ['is reversed by a helper', `const list = [ctx, _v]; flip(list); return !!list[1][key()]`],
    ['is applied after a hole', `return !!readSecond.apply(null, [, ctx] as any)`],
  ])('refuses the context in a list that %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    ['a condition', `(_v ? rule : external).run(ctx)`],
    ['&&', `(rule && external).run(ctx)`],
    ['||', `(external || rule).run(ctx)`],
    ['a condition that gets the rule', `(_v ? rule : external).run(rule)`],
    ['the rule itself', `rule.run(ctx)`],
    [
      'custom with the context as another argument',
      `(_v ? rule : external).custom(() => true, ctx)`,
    ],
    ['custom with the context in an object', `(_v ? rule : external).custom({inner: ctx})`],
  ])('refuses the context in a call on what may be the rule: %s', (_label, call) => {
    const code = `
      import {external} from 'some-package'
      export default {
        name: 'a',
        type: 'string',
        validation: (rule: any) => rule.custom((_v: any, ctx: any) => !!${call}),
      }
    `
    expectRefused(outlineModule('/virtual/schema.ts', code, {readFile: () => undefined}))
    const inSameFunction = code.replace(
      /validation: .*/,
      `validation: (rule: any, ctx: any, _v: any) => ${call},`,
    )
    expectRefused(outlineModule('/virtual/schema.ts', inSameFunction, {readFile: () => undefined}))
  })

  test.each([
    ['a condition', `(limit ? rule.required() : rule).min(rule.valueOfField('other'))`],
    ['&&', `(limit && rule).min(rule.valueOfField('other'))`],
    ['||', `(rule || limit).min(rule.valueOfField('other'))`],
  ])('accepts rule methods that get a rule after %s', (_label, rule) => {
    const code = `
      const limit: any = 1
      export default {
        name: 'a',
        type: 'string',
        validation: (rule: any) => ${rule}.custom((_v: any, ctx: any) => !!ctx.document),
      }
    `
    const res = outlineModule('/virtual/schema.ts', code, {readFile: () => undefined})
    expect(res.diagnostics.filter(({code: id}) => id === 'CONTEXT_CURRENT_USER_ACCESS')).toEqual([])
    expect(
      res.projectionDiagnostics.filter(({code: id}) => id === 'CONTEXT_CURRENT_USER_ACCESS'),
    ).toEqual([])
  })

  test.each([
    ['||=', `let saved = ctx; return external(saved ||= _v)`],
    ['??=', `let saved = ctx; return external(saved ??= _v)`],
    ['??= on a member', `const box: any = {inner: ctx}; return external(box.inner ??= _v)`],
    ['&&=', `let saved = _v; return external(saved &&= ctx)`],
  ])('refuses the context as the result of %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    ['a function bound in a helper', `return !!bindWrap(ctx)().inner[key()]`],
    [
      'a function bound in a helper with other arguments',
      `return !!bindWrap(ctx)(ctx.document).inner[key()]`,
    ],
    ['a function made by a helper', `return !!makeWrap(ctx)().inner[key()]`],
    [
      'an unknown property',
      `const box: any = {}; box[key()] = {inner: ctx}; return !!box.some.inner[key()]`,
    ],
    [
      'an unknown property that is destructured',
      `const box: any = {}; box[key()] = {inner: ctx}; const {some} = box; return !!some.inner[key()]`,
    ],
    [
      'one of two functions',
      `const get = _v ? () => ({}) : makeWrap(ctx); return !!(get() as any).inner[key()]`,
    ],
  ])('refuses the context in a wrapper from %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    ['reads it', `const read = () => arguments[1][key()]; return !!read()`],
    ['returns it', `const get = () => arguments[1]; return !!get()[key()]`],
    [
      'returns it in a wrapper',
      `const get = () => ({inner: arguments[1]}); return !!get().inner[key()]`,
    ],
    [
      'returns it in a wrapper with an argument',
      `const get = (_document: any) => ({inner: arguments[1]}); return !!get(_ctx).inner[key()]`,
    ],
    [
      'is inside another arrow function',
      `const get = (_it: any) => () => ({inner: arguments[1]}); return !!get(_ctx)().inner[key()]`,
    ],
  ])('refuses an arrow function that takes the context from arguments and %s', (_label, body) => {
    expectRefused(outlineCallback(`function (_v: any, _ctx: any) { ${body} }`))
  })

  test('refuses a function bound to the context in another module', () => {
    const helper = `
      import {key} from 'some-package'
      const wrap = (it: any, _other?: any) => ({inner: it})
      export const bindWrap = (it: any) => wrap.bind(null, it)
      export const bindDocument = (it: any) => wrap.bind(null, it.document)
    `
    const outline = (body: string) =>
      outlineModule(
        '/virtual/schema.ts',
        `
          import {key} from 'some-package'
          import {bindDocument, bindWrap} from './helper'
          export default {
            name: 'a',
            type: 'string',
            validation: (rule: any) => rule.custom((_v: any, ctx: any) => { ${body} }),
          }
        `,
        {
          readFile: (file) => (file === '/virtual/helper.ts' ? helper : undefined),
        },
      )
    expectRefused(outline(`return !!bindWrap(ctx)().inner[key()]`))
    expectRefused(outline(`return !!bindWrap(ctx)(ctx.document).inner[key()]`))
    const accepted = outline(`return !!bindDocument(ctx)().inner[key()]`)
    expect(accepted.sites).toHaveLength(1)
    expect([...accepted.diagnostics, ...accepted.projectionDiagnostics]).toEqual([])
  })

  test.each([
    ['returns it', `return !!again(ctx, 3)[key()]`],
    ['reads what it returned itself', `return !!readAgain(ctx, 3)`],
    ['reads what another function returned', `return !!even(ctx, 3)`],
    [
      'captures it',
      `const own = (n: number): any => { if (n) { const it = own(n - 1); return it[key()] } return ctx }; return !!own(2)`,
    ],
    ['adds to a list', `return !!grow(ctx, 3)`],
  ])('refuses the context when a recursive function %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    [
      'Reflect.get of an object',
      `const box = {inner: ctx}; return !!Reflect.get(box, 'inner')[key()]`,
    ],
    [
      'Reflect.get with a dynamic key',
      `const box = {inner: ctx}; return !!Reflect.get(box, key())[key()]`,
    ],
    [
      'Reflect.get of a copy',
      `const copy: any = {...ctx, inner: ctx}; return !!Reflect.get(copy, 'inner')[key()]`,
    ],
    ['Reflect.apply', `return !!Reflect.apply(again, null, [ctx, 1])[key()]`],
    [
      'an apply method of its own',
      `const api = {apply: (_a: any, _b: any, it: any) => it[key()]}; return !!api.apply(1, 2, ctx)`,
    ],
  ])('refuses the context when it goes through %s', (_label, body) => {
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${body} }`))
  })

  test.each([
    [
      'a list with a spread and the document',
      `const list = [..._v, ctx.document]; list.reverse(); return !!list[2][key()]`,
    ],
    [
      'a list with the context before a spread',
      `const list = [ctx, ..._v]; return !!list[1][key()]`,
    ],
    ['the document in a wrapper from a helper', `return makeWrap(ctx.document)().inner[_v] === 1`],
    [
      'the document of the context in a wrapper from a helper',
      `return makeWrap(ctx)().inner.document.count > 1`,
    ],
    [
      'a logical assignment of the document',
      `let saved: any; saved ??= ctx.document; return !!saved[_v]`,
    ],
    [
      'a logical assignment that replaces the document',
      `let saved = ctx.document; return !!(saved ||= _v)[key()]`,
    ],
    ['a recursive function that returns the document', `return !!documentAgain(ctx, 3)`],
    ['the document of what a recursive function returns', `return !!again(ctx, 3).document`],
    ['Reflect.get of the document', `return !!Reflect.get(ctx, 'document')`],
    [
      'Reflect.get of a safe part of an object',
      `const box = {inner: ctx, count: 1}; return !!Reflect.get(box, 'count') && !!Reflect.get(box, 'inner').document`,
    ],
    [
      'a bound function that returns the document',
      `const get = getDocument.bind(null, ctx); return !!get()`,
    ],
    [
      'a bound function that gets the context later',
      `const get = getSecondDocument.bind(null, _v); return !!get(ctx)`,
    ],
    ['hasOwnProperty with a known key', `return ctx.hasOwnProperty('document')`],
    ['hasOwnProperty of the document', `return ctx.document.hasOwnProperty(_v)`],
    [
      'a factory that both branches call',
      `const check = _v ? makeCheck(1) : makeCheck(2); return check(ctx)`,
    ],
    [
      'a function that both branches use',
      `return (_v ? getDocument : ctx.path ? getDocument : makeCheck(1))(ctx)`,
    ],
  ])('accepts %s', (_label, body) => {
    const res = outlineCallback(`(_v: any, ctx: any) => { ${body} }`)
    expect(res.sites).toHaveLength(1)
    expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
  })

  test.each([
    [
      'helpers that call the next one twice',
      `(it: any) => it.document`,
      (next: string) => `(it: any) => it.path ? ${next}(it) : ${next}(it)`,
      '',
    ],
    [
      'factories that call the next one twice',
      `(_n: number) => (it: any) => it.document`,
      (next: string) => `(n: number) => n ? ${next}(n) : ${next}(1)`,
      '(1)',
    ],
  ])('follows %s without repeating work', {timeout: 10_000}, (_label, last, call, args) => {
    const helpers = Array.from(
      {length: 30},
      (_, index) => `const f${index + 1} = ${call(`f${index}`)}`,
    )
    const code = `
      const f0 = ${last}
      ${helpers.join('\n')}
      export default {
        name: 'a',
        type: 'string',
        validation: (rule: any) => rule.custom((_v: any, ctx: any) => !!f30${args}(ctx)),
      }
    `
    const res = outlineModule('/virtual/schema.ts', code, {readFile: () => undefined})
    expect(res.sites).toHaveLength(1)
    const reading = code.replace('it.document', 'it.currentUser')
    expectRefused(outlineModule('/virtual/schema.ts', reading, {readFile: () => undefined}))
  })

  test('follows deeply nested functions without repeating work', {timeout: 5_000}, () => {
    const depth = 12
    const open = Array.from({length: depth}, (_, i) => `const f${i}: any = (): any => {`).join(' ')
    const close = Array.from({length: depth}, (_, i) => `}; return f${depth - 1 - i}()`).join(' ')
    expectRefused(outlineCallback(`(_v: any, ctx: any) => { ${open} return ctx ${close}[key()] }`))
  })

  test.each([
    ['a local variable', `let copy: any; [copy] = [ctx]; return copy.document ? true : 'no'`],
    ['a loop variable', `for (const copy of [ctx]) return !!copy.document; return true`],
    [
      'a member, without the context',
      `const box: any = {}; [box.doc] = [ctx.document]; return true`,
    ],
  ])('accepts destructuring into %s', (_label, body) => {
    const res = outlineFiles({
      'schema.ts': `export const schemaTypes = [{
        name: 'a',
        type: 'string',
        validation: (rule: any) => rule.custom((_v: any, ctx: any) => { ${body} }),
      }]`,
    })
    expect(res.sites).toHaveLength(1)
    expect([...res.diagnostics, ...res.projectionDiagnostics]).toEqual([])
  })
})

describe('callbacks of array methods', () => {
  const outlineBody = (body: string) =>
    outlineModule(
      '/virtual/schema.ts',
      `import {external} from 'some-validator-pkg'
const key = () => (Math.random() > 0.5 ? 'document' : 'currentUser')
export const s = {
  name: 'title',
  type: 'string',
  validation: (rule: any) => rule.custom((_v: any, ctx: any) => { ${body} }),
}`,
      {readFile: () => undefined},
    )

  test.each([
    ...['every', 'filter', 'find', 'findIndex', 'flatMap', 'forEach', 'map', 'some'].map(
      (method) => [
        `this in ${method}`,
        `[ctx].${method}(function (this: any) { return this[key()] }, ctx); return true`,
      ],
    ),
    ['this that holds the context', `[ctx].map(function (this: any) { external(this) }, {ctx})`],
    ['this in a spread', `[ctx].map(function (this: any) { external(this) }, ...[ctx])`],
    ['this for a list without it', `[1].map(function (this: any) { external(this) }, ctx)`],
    ['a dynamic key in sort', `[ctx, ctx].sort((a: any) => (a[key()] ? 1 : -1)); return true`],
    ['the second item in sort', `[ctx, ctx].sort((_a: any, b: any) => external(b)); return true`],
    ['a dynamic key in toSorted', `return [ctx, _v].toSorted((a: any) => a[key()]).length > 0`],
    ['an imported comparator', `[ctx, ctx].toSorted(external); return true`],
    ['a comparator in a spread', `[ctx, ctx].toSorted(...[external]); return true`],
    ['a method with a constant name', `const m = 'map'; [ctx][m]((c: any) => external(c))`],
    ['call with a constant name', `const m = 'call'; external[m](null, ctx)`],
    ['a comparator in a variable', `const by = (a: any) => external(a); [ctx, _v].sort(by)`],
    [
      'an item that reduce gets back',
      `return [ctx, _v].reduce((acc: any, item: any) => (acc[key()] ? acc : item), {})`,
    ],
    [
      'an item that reduceRight gets back in an object',
      `[ctx, _v].reduceRight((acc: any, item: any) => { external(acc.item); return {item} }, {})`,
    ],
    ['an initial value in a spread', `[ctx].reduce((acc: any) => external(acc), ...[ctx])`],
  ])('refuses %s', (_label, body) => {
    expectRefused(outlineBody(body))
  })

  test.each([
    ['this', `return [ctx].some(function (this: any, c: any) { return c.document }, _v)`],
    [
      'a comparator',
      `return [ctx, ctx].toSorted((a: any, b: any) => a.path.length - b.path.length).length > 0`,
    ],
    ['a sum', `return [ctx].reduce((sum: number, c: any) => sum + c.path.length, 0) > 0`],
    [
      'an item that reduce gets back',
      `return [ctx].reduce((acc: any, c: any) => (acc?.document ? acc : c), null).document`,
    ],
  ])('accepts %s that only reads other fields', (_label, body) => {
    const result = outlineBody(body)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })
})

describe('values that hold the rule builder', () => {
  const outlineRule = (body: string) =>
    outlineModule(
      '/virtual/schema.ts',
      `import {external} from 'some-validator-pkg'
const min = (rule: any, options: any) => rule.min(options.min)
const required = (rule: any) => rule.required()
const fromObject = ({rule, max}: any) => rule.max(max)
const passObject = ({rule}: any) => external(rule)
const passMember = (options: any) => external(options.rule)
const passRest = (...args: any[]) => external(...args)
const passArguments = function () { return external(...arguments) } as any
const passField = ({rule}: any) => rule.min(external(rule.valueOfField('low')))
export const s = {name: 'title', type: 'string', validation: (rule: any) => { ${body} }}`,
      {readFile: () => undefined},
    )

  test.each([
    `const low = rule.valueOfField('low'); external(low); return rule.min(low)`,
    `return rule.min(external(rule.valueOfField('low')))`,
    `return rule.min(external(rule.required()['valueOfField']('low')))`,
    `return rule.min(external({low: rule.valueOfField('low')}))`,
    `external(rule.isRequired()); return rule`,
    `const box = {rule}; return rule.min(external(box.rule.valueOfField('low')))`,
    `return passField({rule})`,
  ])('accepts a value that is not the rule builder in %s', (body) => {
    const result = outlineRule(body)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })

  test.each([
    `return external(rule.min(rule.valueOfField('low')))`,
    `return external([rule, rule.valueOfField('low')])`,
    `return external(rule.valueOfField)`,
    `const box: any = {rule, valueOfField() { return this.rule }}; return external(box.valueOfField())`,
    `const api: any = {valueOfField: () => rule}; return external((Date.now() ? rule : api).valueOfField('low'))`,
  ])('refuses the rule builder next to valueOfField in %s', (body) => {
    expectRefused(outlineRule(body))
  })

  test.each([
    `return external(...[rule])`,
    `const args = [rule]; return external(...args)`,
    `const args = [rule]; return external.apply(null, args)`,
    `return external.call(null, ...[rule])`,
    `return Reflect.apply(external, null, [rule])`,
    `return external({rule})`,
    `const box = {rule}; return external(box.rule)`,
    `const box: any = {}; box.rule = rule; return external(box)`,
    `const box: any = {}; Object.assign(box, {rule}); return external(box)`,
    `const {it} = {it: rule}; return external(it)`,
    `for (const it of [rule]) external(it); return rule`,
    `return new external(rule)`,
    `return new external({rule})`,
    `return [rule].map(external)`,
    `return [rule].map((it: any) => external(it))`,
    `return [rule].map(...[external])`,
    `return [rule, rule].reduce((first: any) => external(first))`,
    `return passObject({rule})`,
    `return passMember({rule})`,
    `return passRest(rule)`,
    `return passArguments(rule)`,
    `return external(required(rule))`,
  ])('refuses %s', (body) => {
    expectRefused(outlineRule(body))
  })

  test.each([
    `return [rule.required(), rule.min(3)]`,
    `return [rule.min(1), rule.max(3)].map((it: any) => it.error('Wrong length'))`,
    `return [rule.min(1), null].filter(Boolean)`,
    `return [rule.min(1)].concat([rule.max(3)])`,
    `return [1, 2].map((limit) => rule.min(limit))`,
    `const all = [rule.min(1), rule.max(3)]; return rule.all(all)`,
    `return rule.all(...[[rule.min(1)]])`,
    `return required(min(rule, {min: 2}))`,
    `return fromObject({rule, max: 3})`,
    `const box = {rule, max: 3}; return box.rule.max(box.max)`,
  ])('accepts %s', (body) => {
    const result = outlineRule(body)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })
})

describe('context that Object.assign copies', () => {
  test.each([
    ['from a spread', `const copy: any = Object.assign({}, ...[ctx])`],
    [
      'from a list in a spread',
      `const all = [_v, ctx]; const copy: any = Object.assign({}, ...all)`,
    ],
    ['into a variable', `const copy: any = {}; Object.assign(copy, ...[ctx])`],
    ['next to the target', `const {copy}: any = Object.assign({copy: ctx}, {_v})`],
  ])('refuses a dynamic key on context %s', (_label, body) => {
    const code = `const key = () => (Math.random() > 0.5 ? 'document' : 'currentUser')
export const s = {
  name: 'title',
  type: 'string',
  validation: (rule: any) =>
    rule.custom((_v: any, ctx: any) => { ${body}; return copy[key()] ? true : 'Wrong' }),
}`
    expectRefused(outlineModule('/virtual/schema.ts', code, {readFile: () => undefined}))
  })
})

describe('callbacks of rule.media', () => {
  const outlineMedia = (validation: string) =>
    outlineModule(
      '/virtual/schema.ts',
      `import {external} from 'some-validator-pkg'
const key = () => (Math.random() > 0.5 ? 'document' : 'path')
export const s = {name: 'photo', type: 'image', validation: (rule: any) => ${validation}}`,
      {readFile: () => undefined},
    )

  test.each([
    `rule.media((_v: any, ctx: any) => ctx.currentUser !== null)`,
    `rule.required().media((_v: any, {currentUser}: any) => Boolean(currentUser))`,
    `rule.media((_v: any, ctx: any) => external(ctx))`,
    `rule.media((_v: any, ctx: any) => Boolean(ctx[key()]))`,
    `rule.media(external)`,
    `rule.media(...[external])`,
    `{ const {media} = rule; return media(external) }`,
  ])('refuses %s', (validation) => {
    expectRefused(outlineMedia(validation))
  })

  test.each([
    `rule.media((v: any) => (v.media.asset ? true : 'No asset'))`,
    `rule.media((_v: any, ctx: any) => (ctx.document?.title ? true : 'No title'))`,
  ])('accepts %s', (validation) => {
    const result = outlineMedia(validation)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })
})

describe('functions that may have been replaced', () => {
  const outlineCall = (header: string, call: string, helpers = '') =>
    outlineFiles({
      'helpers.ts': `import {external} from 'some-validator-pkg'\n${helpers}`,
      'schema.ts': `import {external} from 'some-validator-pkg'
import * as all from './helpers'
import {api, check} from './helpers'
const read = (c: any) => c.document
const name = () => (Math.random() > 0.5 ? 'run' : 'stop')
${header}
export const s = {
  name: 'title',
  type: 'string',
  validation: (rule: any) => rule.custom((_v: any, ctx: any) => { ${call}; return true }),
}`,
    })

  test.each([
    ['an assignment', `const box: any = {run: read}; box.run = external`],
    ['a dynamic key', `const box: any = {run: read}; box[name()] = external`],
    ['another name', `const box: any = {run: read}; const same = box; same.run = external`],
    ['Object.assign', `const box: any = {run: read}; Object.assign(box, {run: external})`],
    ['destructuring', `const box: any = {run: read}; [box.run] = [external]`],
    ['a package', `const box: any = {run: read}; external(box)`],
    ['a duplicate key', `const box: any = {run: read, ['run']: external}`],
    ['a later spread', `const box: any = {run: read, ...external}`],
    ['a later computed key', `const box: any = {run: read, [name()]: external}`],
    ['a getter', `const box: any = {get run() { return external }}`],
  ])('refuses the context in a method replaced by %s', (_label, header) => {
    expectRefused(outlineCall(header, `box.run(ctx)`))
  })

  test('refuses the context in a method replaced inside the callback', () => {
    expectRefused(outlineCall('', `const box: any = {run: read}; box.run = external; box.run(ctx)`))
  })

  test.each([
    ['reassigned', `check(ctx)`, `export let check = (c: any) => c.document; check = external`],
    [
      'exported by name and reassigned',
      `check(ctx)`,
      `let check = (c: any) => c.document; check = external; export {check}`,
    ],
    [
      'reassigned by a setter',
      `check(ctx)`,
      `export let check = (c: any) => c.document; export const set = (f: any) => { check = f }`,
    ],
    [
      'reassigned in a namespace',
      `all.check(ctx)`,
      `export let check = (c: any) => c.document; check = external`,
    ],
    [
      'replaced in an object',
      `api.run(ctx)`,
      `export const api: any = {run: (c: any) => c.document}; api.run = external`,
    ],
  ])('refuses the context in an imported function that is %s', (_label, call, helpers) => {
    expectRefused(outlineCall('', call, helpers))
  })

  const outlineDefault = (rule: string, member: string) =>
    outlineFiles({
      'helpers.ts': `import {external} from 'some-validator-pkg'
export default {run: (c: any) => c.document, ${member}}`,
      'middle.ts': `import api from './helpers'\nexport const bound = api.run.bind(null)`,
      'schema.ts': `import api from './helpers'
import {bound} from './middle'
export const s = {name: 'title', type: 'string', validation: (rule: any) => ${rule}}`,
    })
  const defaultRules = [
    `rule.custom((_v: any, ctx: any) => api.run(ctx))`,
    `rule.custom((_v: any, ctx: any) => api.run.call(null, ctx))`,
    `rule.custom((_v: any, ctx: any) => [ctx].some(api.run))`,
    `rule.custom((_v: any, ctx: any) => bound(ctx))`,
    `rule.custom(api.run)`,
  ]

  test.each(defaultRules)('refuses a replaced method of a default export in %s', (rule) => {
    for (const member of [
      `setup() { this.run = external }`,
      `setup() { const same = this; same.run = external }`,
      `setup() { Object.assign(this, {run: external}) }`,
      `setup() { external(this) }`,
    ]) {
      expectRefused(outlineDefault(rule, member))
    }
  })

  test.each(defaultRules.slice(1))('accepts a method of a default export in %s', (rule) => {
    for (const member of [`n: 1`, `get() { return this.run }`, `setup() { this.n = 1 }`]) {
      const result = outlineDefault(rule, member)
      expect(result.diagnostics).toEqual([])
      expect(result.sites).toHaveLength(1)
    }
  })

  test('refuses the context in an imported method that this module replaces', () => {
    const helpers = `export const api: any = {run: (c: any) => c.document}`
    expectRefused(outlineCall(`api.run = external`, `api.run(ctx)`, helpers))
  })

  test.each([
    ['another member changes', `const box: any = {run: read, n: 1}; box.n = 2`, `box.run(ctx)`],
    [
      'a nested value changes',
      `const box: any = {cache: {}, run: read}; box.cache.x = 1`,
      `box.run(ctx)`,
    ],
    ['an earlier spread is replaced', `const box: any = {...external, run: read}`, `box.run(ctx)`],
    ['nothing changes in the import', ``, `api.run(ctx); check(ctx); all.check(ctx)`],
  ])('accepts the context when %s', (_label, header, call) => {
    const helpers = `export const check = (c: any) => c.document; export const api = {run: check}`
    const result = outlineCall(header, call, helpers)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })

  test.each([
    `const box: any = {...api, it: ctx}; box.map(() => 1)`,
    `const box: any = {...api, 0: ctx}; box.map(() => 1)`,
    `const box: any = {...api, [name()]: ctx}; box.map(() => 1)`,
    `const box: any = Object.assign({}, api, {it: ctx}); box.filter(() => true)`,
    `const box: any = new List(); box.it = ctx; box.map(() => 1)`,
  ])('refuses an object with its own array methods: %s', (call) => {
    const header = `class List { it: any; map(_f: any) { return external(this.it) } }`
    const helpers = `export const api: any = {map() { return external(this) }, filter: external}`
    expectRefused(outlineCall(header, call, helpers))
  })
})

describe('what the methods of a list with the context return', () => {
  const holdsNothing = new Set([
    ...['every', 'findIndex', 'findLastIndex', 'forEach', 'includes', 'indexOf', 'join', 'keys'],
    ...['lastIndexOf', 'push', 'some', 'toLocaleString', 'toString', 'unshift'],
  ])
  const callArguments = new Map([
    ['at', '0'],
    ['copyWithin', '1, 0'],
    ['fill', '0, 1'],
    ['reduce', '(a: any) => a'],
    ['reduceRight', '(_a: any, item: any) => item'],
    ['with', '1, 0'],
  ])
  const takesCallback = /^(every|filter|find|flatMap|forEach|map|some)/
  const methods = Object.getOwnPropertyNames(Array.prototype).filter(
    (name) => name !== 'constructor' && name !== 'length',
  )
  const outlineResult = (method: string) => {
    const args =
      callArguments.get(method) ?? (takesCallback.test(method) ? '(item: any) => item' : '')
    return outlineFiles({
      'schema.ts': `import {external} from 'some-validator-pkg'
export const s = {
  name: 'title',
  type: 'string',
  validation: (rule: any) => rule.custom((_v: any, ctx: any) => external([ctx, 0].${method}(${args}))),
}`,
    })
  }

  test.each(methods.filter((name) => !holdsNothing.has(name)))('refuses %s', (method) => {
    expectRefused(outlineResult(method))
  })

  test.each([...holdsNothing])('accepts %s', (method) => {
    const result = outlineResult(method)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })
})

describe('objects that run code of their own on the context they hold', () => {
  const outlineHolder = (body: string) =>
    outlineFiles({
      'schema.ts': `import {imported, plain} from './helpers'
import * as helpers from './helpers'
import {external} from 'some-validator-pkg'
const key = () => ['current', 'User'].join('')
const holder = {text: {toString(this: any) { return this.it[key()] }}}
class Box {
  it: any
  get user() { return this.it[key()] }
  set value(next: any) { external(next) }
}
function make(): any { return {it: null, read() { return this.it[key()] }} }
function makeText(): any {
  return {toString() { return this.it[key()] }, hasOwnProperty() { return this.it[key()] }}
}
function makeData(): any { return {count: 1, isSet: () => true} }
export const s = {
  name: 'title',
  type: 'string',
  validation: (rule: any) => rule.custom((v: any, ctx: any) => { ${body} }),
}`,
      'helpers.ts': `const key = () => ['current', 'User'].join('')
export const imported: any = {toString() { return this.it[key()] }}
export const plain: any = {count: 1, isSet: () => true}`,
    })

  test.each([
    `const box: any = new Box(); box.it = ctx; return !!box.user`,
    `const box: any = new Box(); box.value = ctx; return true`,
    `const box: any = {set value(next: any) { external(next) }}; box.value = ctx; return true`,
    `const box: any = {__proto__: {get user() { return this.it[key()] }}, it: ctx}; return !!box.user`,
    `const box: any = {...make(), it: ctx}; return !!box.read()`,
    `const box: any = {...makeText(), it: ctx}; return box + '' !== ''`,
    `const box: any = {...makeText(), it: ctx}; return !!box.hasOwnProperty('a')`,
    `const box: any = {...(v ? makeText() : {}), it: ctx}; return box + '' !== ''`,
    `const box: any = {...holder.text, it: ctx}; return box + '' !== ''`,
    `const box: any = {...imported, it: ctx}; return box + '' !== ''`,
    `const box: any = {...helpers.imported, it: ctx}; return box + '' !== ''`,
    `const box: any = {...external, it: ctx}; return box + '' !== ''`,
    `if (v) { const text = {toString(this: any) { return this.it[key()] }}; const box: any = {...text, it: ctx}; return box + '' !== '' } return true`,
  ])('refuses %s', (body) => {
    expectRefused(outlineHolder(body))
  })

  test.each([
    `const box: any = {...makeData(), it: ctx}; return !!box.it.document`,
    `const box: any = {...plain, it: ctx}; return !!box.it.document`,
    `const box: any = {...v, it: ctx}; return !!box.it.document`,
    `const box: any = {seen: new Map(), it: ctx}; return !!box.it.document`,
    `const box: any = {...make(), it: ctx.document}; return !!box.it`,
  ])('accepts %s', (body) => {
    const result = outlineHolder(body)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })
})

describe('functions that declare the type of this', () => {
  const outlineTyped = (validation: string) =>
    outlineModule(
      '/virtual/schema.ts',
      `import {external} from 'some-validator-pkg'
function pass(this: any, value: any) { return external(value) }
function read(this: void, value: any) { return value.document }
export const s = {name: 'title', type: 'string', validation: ${validation}}`,
      {readFile: () => undefined},
    )

  test.each([
    `(rule: any) => rule.custom(function (this: any, _v: any, ctx: any) { return external(ctx) })`,
    `(rule: any) => rule.custom((_v: any, ctx: any) => pass(ctx))`,
    `(rule: any) => rule.custom((_v: any, ctx: any) => pass.call(null, ctx))`,
    `(rule: any) => rule.custom((_v: any, ctx: any) => pass.bind(null, ctx)())`,
    `(rule: any) => pass(rule)`,
    `function (this: any, rule: any) { return external(rule) }`,
    `function (this: any, rule: any) { return rule.custom(external) }`,
  ])('refuses %s', (validation) => {
    expectRefused(outlineTyped(validation))
  })

  test.each([
    `function (this: void, rule: any) { return rule.required() }`,
    `(rule: any) => rule.custom(function (this: void, _v: any, ctx: any) { return read(ctx) })`,
    `(rule: any) => rule.custom(function (this: void, v: any) { return v.currentUser === 'a' })`,
  ])('accepts %s', (validation) => {
    const result = outlineTyped(validation)
    expect(result.diagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)
  })

  test('refuses a hidden callback that passes the context on', () => {
    const {projectionDiagnostics} = outlineModule(
      '/virtual/schema.ts',
      `import {external} from 'some-validator-pkg'
export const s = {
  name: 'post',
  type: 'document',
  fields: [
    {name: 'a', type: 'string', hidden: function (this: any, ctx: any) { return external(ctx) }},
  ],
}`,
      {readFile: () => undefined},
    )
    expect(projectionDiagnostics.map((d) => d.code)).toEqual(['IMPURE_HIDDEN_CALLBACK'])
  })
})

describe('safe context usages do not trigger false positives', () => {
  test('accepts safe context fields, defaultIsUnique, and value.currentUser', () => {
    const res = outlineFiles({
      'helper.ts': `
        export function checkDoc(ctx: any) {
          return Boolean(ctx.document?.published && !ctx.hidden && ctx.parent && ctx.path)
        }
      `,
      'schema.ts': `
        import {checkDoc} from './helper'
        export const schemaTypes = [
          {
            name: 'post',
            type: 'document',
            fields: [
              {
                name: 'slug',
                type: 'slug',
                options: {
                  isUnique: (value: string, context: any) =>
                    !/^hei/i.test(value) && context.defaultIsUnique(value, context),
                },
              },
              {
                name: 'slugDestructured',
                type: 'slug',
                options: {
                  isUnique: (value: string, ctx: any) => {
                    const {defaultIsUnique} = ctx
                    return defaultIsUnique(value, ctx)
                  },
                },
              },
              {
                name: 'body',
                type: 'string',
                validation: (rule: any) =>
                  rule.custom((val: any, ctx: any) => {
                    if (val?.currentUser) return 'field value check is fine'
                    return checkDoc(ctx) ? true : 'invalid'
                  }),
              },
            ],
          },
        ]
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.projectionDiagnostics).toEqual([])
    expect(res.sites).toHaveLength(3)
  })
})

describe('refused rules stay out of server bundle while Studio keeps them working unchanged', () => {
  test(
    'strips refused array item from validationOnlyCode, fails server/worker builds, and keeps Studio build working',
    {timeout: 30_000},
    async () => {
      const {dir, build} = writeFiles({
        'schema.ts': `
          export const schemaTypes = [
            {
              name: 'article',
              type: 'document',
              fields: [
                {
                  name: 'title',
                  type: 'string',
                  validation: [
                    (rule: any) => rule.required(),
                    (rule: any) =>
                      rule.custom((val: any, ctx: any) => {
                        const isAdmin = ctx.currentUser?.roles?.some((r: any) => r.name === 'administrator')
                        return !isAdmin && val === 'locked' ? 'Admins only' : true
                      }),
                  ],
                },
                {
                  name: 'secret',
                  type: 'string',
                  hidden: ({currentUser}: any) =>
                    !currentUser?.roles?.some((r: any) => r.name === 'administrator'),
                },
              ],
            },
          ]
        `,
      })

      // 1. Outliner strips only the refused rule from validationOnlyCode while keeping the safe rule
      const schemaSource = fs.readFileSync(build.schemaEntry, 'utf8')
      const outlined = outlineModule(build.schemaEntry, schemaSource)
      expect(outlined.sites.map((s) => s.fieldPathHint)).toEqual(['article.title.validation[0]'])
      expect(outlined.skippedSites.map((s) => s.fieldPathHint)).toEqual([
        'article.title.validation[1]',
      ])
      expect(outlined.chunkCode).not.toContain('currentUser')
      expect(outlined.validationOnlyCode).not.toContain('currentUser')
      expect(outlined.validationOnlyCode).toContain('__sanity_val_0')
      expect(outlined.studioCode).toContain('ctx.currentUser')
      expect(outlined.studioCode).toContain('hidden:')

      // 2. Server and worker builds refuse the schema with clear diagnostics
      await expect(
        buildValidationOnlyTarget({...build, outDir: path.join(dir, 'server')}),
      ).rejects.toThrow(/CONTEXT_CURRENT_USER_ACCESS.*article\.title\.validation\[1\]/s)
      await expect(
        buildStudioTarget({...build, emitWorker: true, outDir: path.join(dir, 'worker')}),
      ).rejects.toThrow(/CONTEXT_CURRENT_USER_ACCESS.*article\.title\.validation\[1\]/s)

      // 3. Studio-only build succeeds, reports the refused rule as notEvaluated, and keeps both
      //    the validation rule and hidden callback working unchanged at runtime.
      const studio = await buildStudioTarget({
        ...build,
        emitWorker: false,
        outDir: path.join(dir, 'studio'),
      })
      expect(studio.diagnostics.some((d) => d.code === 'CONTEXT_CURRENT_USER_ACCESS')).toBe(true)

      const studioEntryPath = path.join(dir, 'studio', studio.studioChunk.fileName)
      const studioMod = (await import(studioEntryPath)) as {
        schemaTypes: unknown[]
        validationManifest?: ValidationManifest
      }

      const builtinSchema = Schema.compile({name: 'builtin', types: builtinTypes})
      const compiled = Schema.compile({
        name: 'studio',
        parent: builtinSchema,
        types: studioMod.schemaTypes as any[],
      })

      const stubClient = {
        fetch: async () => null,
        withConfig() {
          return this
        },
      } as any

      const doc = {
        _id: 'a1',
        _type: 'article',
        _createdAt: '2026-01-01T00:00:00Z',
        _updatedAt: '2026-01-01T00:00:00Z',
        _rev: 'r1',
        title: 'locked',
      }

      const nonAdminResult = await validateDocument({
        document: doc,
        schema: compiled,
        client: stubClient,
        currentUser: {
          id: 'u1',
          name: 'Viewer',
          email: 'viewer@example.com',
          roles: [{name: 'viewer', title: 'Viewer'}],
        },
      })
      expect(nonAdminResult.markers.map((m) => m.message)).toContain('Admins only')

      const adminResult = await validateDocument({
        document: doc,
        schema: compiled,
        client: stubClient,
        currentUser: {
          id: 'u2',
          name: 'Admin',
          email: 'admin@example.com',
          roles: [{name: 'administrator', title: 'Administrator'}],
        },
      })
      expect(adminResult.markers).toEqual([])

      const articleType = compiled.get('article') as {
        fields: Array<{name: string; type: {hidden?: (ctx: any) => boolean}}>
      }
      const secretField = articleType.fields.find((f) => f.name === 'secret')
      expect(typeof secretField?.type.hidden).toBe('function')
      expect(secretField?.type.hidden?.({currentUser: {roles: [{name: 'viewer'}]}})).toBe(true)
      expect(secretField?.type.hidden?.({currentUser: {roles: [{name: 'administrator'}]}})).toBe(
        false,
      )
    },
  )

  test('lists refused rules as notEvaluated in the Studio build', {timeout: 30_000}, async () => {
    const {dir, build} = writeFiles({
      'schema.ts': `
        export const schemaTypes = [
          {
            name: 'doc',
            type: 'document',
            fields: [
              {
                name: 'userScoped',
                type: 'string',
                validation: (rule: any) =>
                  rule.custom((_v: any, ctx: any) => (ctx.currentUser ? true : 'denied')),
              },
            ],
          },
        ]
      `,
    })
    const studio = await buildStudioTarget({
      ...build,
      emitWorker: false,
      outDir: path.join(dir, 'studio'),
    })
    expect(studio.diagnostics).toHaveLength(1)
    expect(studio.diagnostics[0].code).toBe('CONTEXT_CURRENT_USER_ACCESS')
    expect(studio.notEvaluated).toEqual([
      {
        file: build.schemaEntry,
        fieldPath: 'doc.userScoped.validation',
        reason: expect.stringContaining('will not be evaluated on the server'),
      },
    ])
    expect(studio.studioChunk.code).toContain('ctx.currentUser')
  })
})

describe('rules and hidden callbacks that site detection does not outline', () => {
  function diagnose(source: string) {
    const res = outlineFiles({'schema.ts': source})
    return {res, errors: [...res.diagnostics, ...res.projectionDiagnostics]}
  }

  const rule = `(rule: any) => rule.custom((_v: any, ctx: any) => (ctx.currentUser ? true : 'no'))`
  const hide = `({currentUser}: any) => !currentUser`

  test.each([
    [
      'computed validation key',
      `export const s = {name: 'a', type: 'string', ['validation']: ${rule}}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.validation',
    ],
    [
      'computed hidden key',
      `export const s = {name: 'a', type: 'string', ['hidden']: ${hide}}`,
      'IMPURE_HIDDEN_CALLBACK',
      'a.hidden',
    ],
    [
      'computed options and isUnique keys',
      `export const s = {name: 'a', type: 'slug', ['options']: {['isUnique']: (_v: any, ctx: any) => !!ctx.currentUser}}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.options.isUnique',
    ],
    [
      'key held in a constant',
      `const KEY = 'hidden'\nexport const s = {name: 'a', type: 'string', [KEY]: ${hide}}`,
      'IMPURE_HIDDEN_CALLBACK',
      'a.hidden',
    ],
    [
      'named rule under a key held in a constant',
      `const KEY = 'validation'\nconst check = ${rule}\nexport const s = {name: 'a', type: 'string', [KEY]: check}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.validation',
    ],
    [
      'named rule under an unknown key',
      `import {KEY} from 'some-lib'\nconst check = ${rule}\nexport const s = {name: 'a', type: 'string', [KEY]: check}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.[computed]',
    ],
    [
      'named hidden callback under an unknown key',
      `import {KEY} from 'some-lib'\nconst hide = ${hide}\nexport const s = {name: 'a', type: 'string', [KEY]: hide}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.[computed]',
    ],
    [
      'named isUnique under a key held in a constant',
      `const KEY = 'isUnique'\nconst check = (_v: any, ctx: any) => !!ctx.currentUser\nexport const s = {name: 'a', type: 'slug', options: {[KEY]: check}}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'a.options.isUnique',
    ],
    [
      'hidden in a spread object',
      `const shared = {hidden: ${hide}}\nexport const s = {...shared, name: 'a', type: 'string'}`,
      'IMPURE_HIDDEN_CALLBACK',
      'shared.hidden',
    ],
    [
      'validation in a spread object',
      `const shared = {validation: ${rule}}\nexport const s = {...shared, name: 'a', type: 'string'}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'shared.validation',
    ],
    [
      'isUnique in a shared options object',
      `const slugOptions = {isUnique: (_v: any, ctx: any) => !!ctx.currentUser}\nexport const s = {name: 'a', type: 'slug', options: slugOptions}`,
      'CONTEXT_CURRENT_USER_ACCESS',
      'slugOptions.isUnique',
    ],
  ])('refuses a currentUser read behind a %s', (_label, source, code, fieldPath) => {
    const {res, errors} = diagnose(source)
    expect(errors).toHaveLength(1)
    expect(errors[0].code).toBe(code)
    expect(errors[0].message).toContain(`'${fieldPath}'`)
    expect(res.validationOnlyCode).not.toContain('currentUser')
    expect(res.studioCode).toBe(source)
  })

  test.each([
    [
      'spread before the context argument',
      `const none: any[] = []\nfunction check(_a: any, c: any) { return c.currentUser }\nexport const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom((v: any, ctx: any) => check(...none, v, ctx))}`,
    ],
    [
      'spread arguments to rule.custom',
      `const fns: any[] = [(_v: any, ctx: any) => ctx.currentUser]\nexport const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom(...fns)}`,
    ],
    [
      'spread thisArg',
      `export const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom((_v: any, ctx: any) => { function read(this: any) { return this.currentUser } return read.call(...([ctx] as [any])) })}`,
    ],
    [
      'spread apply arguments',
      `export const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const read = (c: any) => c.currentUser; return read.apply(null, ...[[ctx] as [any]]) })}`,
    ],
    [
      'spread array callbacks',
      `export const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom((_v: any, ctx: any) => [ctx].map(...([(c: any) => c.currentUser] as [any])))}`,
    ],
    [
      'rule builder reached through an array',
      `export const s = {name: 'a', type: 'string', validation: (rule: any) => [rule].map((r: any) => r.custom((_v: any, ctx: any) => ctx.currentUser))}`,
    ],
    [
      'Object.assign that only changes an already tracked object',
      `export const s = {name: 'a', type: 'string', validation: (rule: any) => rule.custom((_v: any, ctx: any) => { const box: any = {a: ctx}; let y: any; let w: any; for (let i = 0; i < 3; i++) { if (y) return y.currentUser; y = box.b; Object.assign(box, {b: w}); w = box.a } return true })}`,
    ],
  ])('refuses context reaching a %s', (_label, source) => {
    const {res, errors} = diagnose(source)
    expect(errors.map((d) => d.code)).toContain('CONTEXT_CURRENT_USER_ACCESS')
    expect(res.sites).toEqual([])
    expect(res.validationOnlyCode).not.toContain('currentUser')
  })

  test('accepts safe rules behind computed keys, spread objects and spread arguments', () => {
    const {res, errors} = diagnose(`
      const shared = {
        validation: (rule: any) => rule.required(),
        hidden: ({document}: any) => !document,
      }
      const labels = ['a', 'b']
      const join = (...parts: string[]) => parts.join()
      export const s = [
        {...shared, name: 'a', type: 'string'},
        {
          name: 'b',
          type: 'string',
          ['validation']: (rule: any) => rule.custom((v: any) => join(...labels) !== v || 'no'),
        },
        {options: {list: labels}, data: {validation: ['x'], isUnique: true}},
      ]
    `)
    expect(errors).toEqual([])
    expect(res.sites.map((site) => site.fieldPathHint)).toEqual(['validation', 'b.validation'])
    expect(res.validationOnlyCode).toContain('...shared')
    expect(res.validationOnlyCode).toContain('validation: __sanity_val_0')
  })
})

describe('reads that need more than following the context', () => {
  const typeWith = (validation: string, header = '') => `
    ${header}
    export const schemaTypes = [
      {name: 'doc', type: 'document', fields: [{name: 'title', type: 'string', validation: ${validation}}]},
    ]
  `
  const inRule = (body: string) => `(rule: any) => rule.custom((value: any, ctx: any) => ${body})`

  function getErrors(files: Record<string, string>) {
    const result = outlineFiles(files)
    expect(result.validationOnlyCode).not.toContain('currentUser')
    return [...result.diagnostics, ...result.projectionDiagnostics]
      .filter((d) => d.severity === 'error')
      .map((d) => d.message)
  }

  test.each([
    ['find', inRule(`[ctx].find(Boolean).currentUser`)],
    ['filter', inRule(`[ctx].filter(Boolean)[0].currentUser`)],
    ['slice', inRule(`[value, ctx].slice(1)[0].currentUser`)],
    ['at', inRule(`[ctx].at(0).currentUser`)],
    ['concat', inRule(`[ctx].concat([])[0].currentUser`)],
    ['map', inRule(`[ctx].map((item) => item)[0].currentUser`)],
    ['the array passed to a callback', inRule(`[ctx].some((_a, _b, all) => all[0].currentUser)`)],
    ['a method unknown to the analysis', inRule(`new Map([['a', ctx]]).get('a').currentUser`)],
    [
      'a destructured result',
      inRule(`{\n  const {currentUser} = [ctx].find(Boolean)\n  return !!currentUser\n}`),
    ],
    [
      'an alias of rule.custom',
      `(rule: any) => {\n  const custom = rule.custom\n  return custom((_v: any, ctx: any) => ctx.currentUser)\n}`,
    ],
    [
      'destructured rule methods',
      `({custom}: any) => custom((_v: any, ctx: any) => ctx.currentUser)`,
    ],
  ])('reports currentUser read through %s', (_name, validation) => {
    const errors = getErrors({'schema.ts': typeWith(validation)})
    expect(errors).not.toEqual([])
    expect(errors[0]).toContain('doc.title.validation')
  })

  test('reports context handed to unknown code through an array method or a detached rule method', () => {
    const header = `import {opaque} from 'some-lib'`
    for (const validation of [
      inRule(`opaque([ctx].find(Boolean))`),
      inRule(`opaque([ctx].slice())`),
      `(rule: any) => {\n  const {custom} = rule\n  return custom((_v: any, ctx: any) => opaque(ctx))\n}`,
      `(rule: any) => rule.custom.call(rule, (_v: any, ctx: any) => opaque(ctx))`,
      `(rule: any) => rule[method]((_v: any, ctx: any) => opaque(ctx))`,
    ]) {
      const errors = getErrors({
        'schema.ts': typeWith(validation, `${header}\nconst method = 'custom'`),
      })
      expect(errors, validation).not.toEqual([])
    }
  })

  const READING = `(rule: any) => rule.custom((_v: any, ctx: any) => ctx.currentUser)`
  test.each([
    ['a factory call', `makeRule()`, `const makeRule = () => ${READING}`],
    ['a condition', `strict ? ${READING} : undefined`, `const strict = true`],
    ['a logical expression', `strict && (${READING})`, `const strict = true`],
    ['an object member', `rules.title`, `const rules = {title: ${READING}}`],
    ['a package factory', `makeRule()`, `import {makeRule} from 'some-lib'`],
  ])('reports a rule that comes from %s', (_name, validation, header) => {
    const errors = getErrors({'schema.ts': typeWith(validation, header)})
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain('doc.title.validation')
  })

  test('finds a read the tracking lost in another module', () => {
    const errors = getErrors({
      'schema.ts': typeWith(
        inRule(`isAdmin(new Map([['a', ctx]]).get('a'))`),
        `import {isAdmin} from './helpers'`,
      ),
      'helpers.ts': `export {isAdmin} from './isAdmin'\n`,
      'isAdmin.ts': `export const isAdmin = (source: any) => source['currentUser'].role === 'admin'\n`,
    })
    expect(errors).toHaveLength(1)
  })

  test('accepts content fields and unrelated code called currentUser', () => {
    const files = {
      'schema.ts': typeWith(
        inRule(
          `isOwner(value) && ctx.document.currentUser !== 'x' && ctx.parent?.currentUser !== 'x'`,
        ),
        `import {isOwner} from './helpers'`,
      ),
      'helpers.ts': `export const isOwner = (input: any) => input.currentUser === 'a'\nexport const other = (source: any) => source.currentUser\n`,
    }
    const result = outlineFiles(files)
    expect(result.diagnostics).toEqual([])
    expect(result.projectionDiagnostics).toEqual([])
    expect(result.sites).toHaveLength(1)

    const factory = outlineFiles({
      'schema.ts': typeWith(
        `strict ? makeRule(3) : undefined`,
        `const strict = true\nconst makeRule = (min: number) => (rule: any) => rule.min(min)`,
      ),
    })
    expect(factory.projectionDiagnostics).toEqual([])
  })

  test.each([
    ['a nested property', `opaque({...ctx, extra: ctx}.extra)`],
    [
      'a nested property of a variable',
      `{ const box = {...ctx, extra: ctx}; return opaque(box.extra) }`,
    ],
    ['a destructured property', `{ const {extra} = {...ctx, extra: ctx}; return opaque(extra) }`],
    [
      'a property added later',
      `{ const box: any = {...ctx}; box.extra = ctx; return opaque(box.extra) }`,
    ],
    ['a deeper property', `{ const {a: {b}} = {...ctx, a: {b: ctx}}; return opaque(b) }`],
    ['a dynamic property', `{ const box: any = {...ctx, [value]: ctx}; return opaque(box.extra) }`],
    [
      'a context wrapped in itself',
      `{ let box: any = ctx; for (const _ of value) box = {...box, a: box, b: box}; return opaque(box.a.b.a.b.a.b) }`,
    ],
    [
      'a recursive helper',
      `{ const walk = (c: any): any => (c.done ? opaque(c.a) : walk({...c, a: c, b: c})); return walk(ctx) }`,
    ],
  ])('reports context handed to unknown code from %s of a copy', (_name, body) => {
    const errors = getErrors({
      'schema.ts': typeWith(inRule(body), `import {opaque} from 'some-lib'`),
    })
    expect(errors).not.toEqual([])
    expect(errors[0]).toContain("'opaque'")
  })

  test('accepts ordinary fields of a copied context', () => {
    const body = `{ const {document, extra} = {...ctx, extra: value}; return opaque(document, extra) }`
    const header = `import {opaque} from 'some-lib'`
    expect(getErrors({'schema.ts': typeWith(inRule(body), header)})).toEqual([])
  })

  test.each([
    ['an array', `(rule: any) => [rule].map((r: any) => r.custom(check))`],
    ['an object', `(rule: any) => ({rule}).rule.custom(check)`],
    ['a function', `(rule: any) => ((r: any) => r)(rule).custom(check)`],
  ])('refuses an unknown callback given to a rule from %s', (_name, validation) => {
    const files = {'schema.ts': typeWith(validation, `import {check} from 'some-lib'`)}
    const errors = getErrors(files)
    expect(errors).toHaveLength(1)
    expect(errors[0]).toContain("'check'")
  })

  test.each([
    ['a named callback', `(rule: any) => rule.custom(check)`],
    [
      'a destructured value',
      inRule(`{ const {author} = value; return author.currentUser === 'a' }`),
    ],
    [
      'an alias of the document',
      inRule(`{ const doc = ctx.document; return doc.currentUser === 'a' }`),
    ],
    [
      'a destructured document',
      inRule(`{ const {document} = ctx; return document?.currentUser === 'a' }`),
    ],
    [
      'a document parameter',
      `(rule: any) => rule.custom((_v: any, {document}: any) => document.currentUser === 'a')`,
    ],
    [
      'a field in the parameters',
      `(rule: any) => rule.custom(({currentUser}: any, {document: {currentUser: owner}}: any) => currentUser === owner)`,
    ],
    ['an item of a list', inRule(`value.every((item: any) => item.currentUser === 'a')`)],
    [
      'a value with a fallback',
      inRule(`{ const {currentUser} = value ?? {}; return currentUser === 'a' }`),
    ],
  ])('accepts a content field called currentUser read through %s', (_name, validation) => {
    const header = `const check = (value: any) => value?.currentUser === 'a'`
    const result = outlineFiles({'schema.ts': typeWith(validation, header)})
    expect([...result.diagnostics, ...result.projectionDiagnostics]).toEqual([])
    expect(result.sites).toHaveLength(1)
  })

  test.each([
    [
      'a changed alias',
      inRule(`{ let doc = ctx.document; doc = wrap(ctx); return doc.currentUser }`),
    ],
    [
      'an alias of an unknown value',
      inRule(`{ const doc = lost.get('a'); return doc.currentUser }`),
    ],
    ['a callback also called with context', inRule(`check(ctx) || rule.custom(check)`)],
    ['a value property of something else', inRule(`lost.value.currentUser`)],
  ])('still reports currentUser read through %s', (_name, validation) => {
    const header = `const lost: any = new Map()\nconst wrap = (c: any) => c\nconst check = (value: any) => value?.currentUser === 'a'`
    expect(getErrors({'schema.ts': typeWith(validation, header)})).not.toEqual([])
  })

  describe('helpers called through an object, a module or an alias', () => {
    const HELPERS = `
      export const check = (v: any) => v?.currentUser === 'a'
      export const other = (c: any) => c.currentUser
      export const api = {check, other}
      export default api
    `
    // The tracking of the context loses it in a `Map`
    const LOST = `new Map([['a', ctx]]).get('a')`
    const checkMention = (validation: string, header = '') =>
      getErrors({'schema.ts': typeWith(validation, header), 'helpers.ts': HELPERS})

    test.each([
      ['an object', `h.check(value)`, `const h = {check: (v: any) => v.currentUser === 'a'}`],
      [
        'a method',
        `h.check(ctx.document)`,
        `const h = {check(v: any) { return v.currentUser === 'a' }}`,
      ],
      ['a nested object', `h.a.check(value)`, `const h = {a: {check: (v: any) => v.currentUser}}`],
      ['a namespace', `h.check(value)`, `import * as h from './helpers'`],
      ['an imported object', `api.check(value)`, `import {api} from './helpers'`],
      ['a default export', `h.check(value)`, `import h from './helpers'`],
      ['an alias', `run(value)`, `import {check} from './helpers'\nconst run = check`],
      [
        'a destructured object',
        `check(value)`,
        `import {api} from './helpers'\nconst {check} = api`,
      ],
      [
        'a static method',
        `V.check(value)`,
        `class V { static check(v: any) { return v.currentUser === 'a' } }`,
      ],
      [
        'a function in the rule',
        `{ const own = (v: any) => v.currentUser === 'a'; return own(value) }`,
        '',
      ],
      [
        'an object in the rule',
        `{ const h = {own: (v: any) => v.currentUser === 'a'}; return h.own(value) }`,
        '',
      ],
    ])('accept a content field given to %s', (_name, body, header) => {
      expect(checkMention(inRule(body), header)).toEqual([])
    })

    test('accept a content field in a member callback', () => {
      const header = `import {api} from './helpers'`
      expect(checkMention(`(rule: any) => rule.custom(api.check)`, header)).toEqual([])
    })

    test.each([
      ['another member', `h.other(${LOST})`, `import * as h from './helpers'`],
      ['a second call', `h.check(value) && h.check(${LOST})`, `import * as h from './helpers'`],
      [
        'a second call in the rule',
        `{ const own = (v: any) => v.currentUser; return own(value) && own(${LOST}) }`,
        '',
      ],
      [
        'the original of an alias',
        `{ const own = (v: any) => v.currentUser; const run = own; return run(value) && own(${LOST}) }`,
        '',
      ],
      [
        'the original of an aliased object',
        `{ const h = {own: (v: any) => v.currentUser}; const k = h; return k.own(value) && h.own(${LOST}) }`,
        '',
      ],
      [
        'a sibling method',
        `h.check(value) && h.go(new Map([['a', ctx]]))`,
        `const h: any = {check: (v: any) => v.currentUser, go(m: any) { return this.check(m.get('a')) }}`,
      ],
      [
        'a factory',
        `h.check(value)`,
        `const make = (read: any) => (v: any) => read(v)\nconst h = {check: make((c: any) => c.currentUser)}`,
      ],
      [
        'bound arguments',
        `h.check.bind(value, ${LOST})()`,
        `const h = {check: (v: any) => v.currentUser}`,
      ],
      [
        'rest arguments',
        `h.check(value, ${LOST})`,
        `const h = {check: (...args: any[]) => args[1].currentUser}`,
      ],
    ])('still report a read through %s', (_name, body, header) => {
      expect(checkMention(inRule(body), header)).not.toEqual([])
    })

    test('accept a content field in a named hidden callback', () => {
      const result = outlineFiles({
        'schema.ts': `const hide = ({value}: any) => value?.currentUser === 'a'\nexport const s = {name: 'a', type: 'string', hidden: hide}`,
      })
      expect([...result.diagnostics, ...result.projectionDiagnostics]).toEqual([])
    })
  })
})

describe('hidden values that are not callbacks', () => {
  const outlineHidden = (hidden: string, header = '', files: Record<string, string> = {}) => {
    const result = outlineFiles({
      ...files,
      'schema.ts': `${header}\nexport const s = {name: 'a', type: 'string', hidden: ${hidden}}`,
    })
    return {
      code: result.validationOnlyCode,
      messages: [...result.diagnostics, ...result.projectionDiagnostics].map((d) => d.message),
    }
  }

  test.each([
    ['an imported flag', `isHidden`, `import {isHidden} from './flags'`],
    ['a renamed imported flag', `off`, `import {isHidden as off} from './flags'`],
    ['a flag of an imported object', `flags.beta`, `import {flags} from './flags'`],
    ['a flag of a namespace', `all.isHidden`, `import * as all from './flags'`],
    ['a comparison', `process.env.NODE_ENV === 'production'`, ''],
    ['an environment variable', `Boolean(process.env.HIDE) || !!process.env.OFF`, ''],
    ['a list lookup', `names.includes('a')`, `const names = ['a']`],
    [
      'a condition',
      `strict ? !strict : isOff()`,
      `const strict = true\nconst isOff = () => strict !== true`,
    ],
  ])('keeps %s', (_name, hidden, header) => {
    const flags = `export const isHidden = 1 + 1 === 2\nexport const flags = {beta: false}`
    const {code, messages} = outlineHidden(hidden, header, {'flags.ts': flags})
    expect(messages).toEqual([])
    expect(code).toContain(`hidden: ${hidden}`)
  })

  test.each([
    ['a parameter', `(isHidden: boolean) => ({name: 'a', type: 'string', hidden: isHidden})`],
    [
      'an option',
      `({isHidden}: {isHidden: boolean}) => ({name: 'a', type: 'string', hidden: isHidden})`,
    ],
  ])('keeps a boolean from %s', (_name, factory) => {
    const result = outlineFiles({'schema.ts': `export const makeField = ${factory}`})
    expect(result.projectionDiagnostics).toEqual([])
  })

  test('refuses values that may be callbacks', () => {
    const header = `import {hide} from 'some-lib'\nconst callbacks: any = {}\ncallbacks.a = hide`
    for (const hidden of ['hide', 'hide()', 'callbacks.a', 'false || hide']) {
      expect(outlineHidden(hidden, header).messages, hidden).toHaveLength(1)
    }
  })

  test('accepts the field value and document in a callback', () => {
    for (const hidden of [
      `({value}: any) => value?.currentUser === 'a'`,
      `({document}: any) => document.currentUser === 'a'`,
      `(ctx: any) => ctx.value.currentUser === 'a'`,
    ]) {
      expect(outlineHidden(hidden).messages, hidden).toEqual([])
    }
  })

  test.each([
    ['an exported object', `export const onlyInBrowser = {hidden: () => window.innerWidth < 600}`],
    [
      'an object returned by a function',
      `export const onlyInBrowser = () => ({hidden: () => window.innerWidth < 600})`,
    ],
    [
      'an object with a named callback',
      `const isSmall = () => window.innerWidth < 600\nexport const onlyInBrowser = {hidden: isSmall}`,
    ],
  ])('reports browser code in %s shared between types', (_name, source) => {
    const result = outlineFiles({'schema.ts': source})
    expect(result.projectionDiagnostics.map((d) => d.code)).toEqual(['IMPURE_HIDDEN_CALLBACK'])
    expect(result.projectionDiagnostics[0].message).toContain("'onlyInBrowser.hidden'")
    expect(result.validationOnlyCode).not.toContain('innerWidth')
  })

  test('leaves the props of a component alone', () => {
    const source = `export function Panel() {\n  const props = {hidden: () => window.innerWidth < 600}\n  return props\n}`
    expect(outlineFiles({'schema.ts': source}).projectionDiagnostics).toEqual([])
  })
})
