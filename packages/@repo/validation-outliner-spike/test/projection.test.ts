import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {groupProblems, validateSchema} from '@sanity/schema/_internal'
import {type DocumentValidationResult} from '@sanity/validation'
import {afterAll, describe, expect, test} from 'vitest'

import {outlineModule} from '../src/outliner/outlineModule'
import {buildStudioTarget, buildValidationOnlyTarget} from '../src/rolldown/buildTargets'

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const tempDirs: string[] = []

afterAll(() => {
  for (const dir of tempDirs) fs.rmSync(dir, {recursive: true, force: true})
})

/** A document type whose one field reports the value of `expression` as its error message. */
const reporting = (expression: string, extraProps = '') => `
  export const schemaTypes = [
    {
      name: 'doc',
      type: 'document',
      fields: [
        {
          name: 'title',
          type: 'string',
          ${extraProps}
          validation: (rule: any) => rule.custom((value: any) => String(${expression})),
        },
      ],
    },
  ]
`

function writeFiles(files: Record<string, string>, entryFile = 'schema.ts') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'outliner-projection-'))
  tempDirs.push(dir)
  for (const [name, content] of Object.entries(files)) {
    fs.writeFileSync(path.join(dir, name), content, 'utf8')
  }
  return {
    dir,
    build: {
      schemaEntry: path.join(dir, entryFile),
      schemaRootDir: dir,
      packageAnchorDir: PKG_DIR,
    },
  }
}

async function getServerMessages(files: Record<string, string>): Promise<string[]> {
  const {dir, build} = writeFiles(files)
  const result = await buildValidationOnlyTarget({...build, outDir: path.join(dir, 'out')})
  expect(result.purityAudit.passed).toBe(true)
  const {validate} = await import(result.outputPath!)
  const validation: DocumentValidationResult = await validate({
    document: {_id: 'a', _type: 'doc', title: 'x'},
    customValidation: true,
  })
  return validation.markers.map((marker) => marker.message)
}

/** Outlines `entryFile` from in-memory files. */
function outlineFiles(files: Record<string, string>, entryFile = 'schema.ts') {
  return outlineModule(`/virtual/${entryFile}`, files[entryFile], {
    readFile: (file) => files[path.relative('/virtual', file)],
  })
}

const UI_INPUT = `
  import {Card} from '@sanity/ui'
  export function Input() {
    return <Card />
  }
  export const LIMIT = 3
`

describe('what the server build keeps from schema modules', () => {
  test('runs the setup code of a helper module', {timeout: 30_000}, async () => {
    const messages = await getServerMessages({
      'plugins.ts': `
        export const plugins: Record<string, () => string> = {}
      `,
      'helper.ts': `
        import {plugins} from './plugins'
        import './setup'
        plugins.own = () => 'own'
        export const describePlugins = () => Object.keys(plugins).toSorted().join('+')
      `,
      'setup.ts': `
        import {plugins} from './plugins'
        plugins.imported = () => 'imported'
      `,
      'schema.ts': `import {describePlugins} from './helper'\n${reporting('describePlugins()')}`,
    })
    expect(messages).toEqual(['imported+own'])
  })

  test('keeps data whose keys look like Studio-only properties', {timeout: 30_000}, async () => {
    const messages = await getServerMessages({
      'labels.ts': `export const LABELS = {description: 'Too long', icon: 'star', readOnly: true}\n`,
      'schema.ts': `import {LABELS} from './labels'\n${reporting('Object.values(LABELS).join()')}`,
    })
    expect(messages).toEqual(['Too long,star,true'])
  })

  test.each([
    ['readOnly', 'readOnly: () => window.innerWidth < 600,'],
    ['renderMembers', 'renderMembers: (members: unknown[]) => [...members, window.name],'],
    [
      'block style',
      `of: [{type: 'block', styles: [{title: 'A', value: 'a', component: () => window}]}],`,
    ],
  ])(
    'strips a %s callback and keeps the rules of its type',
    {timeout: 30_000},
    async (_n, prop) => {
      const messages = await getServerMessages({'schema.ts': reporting(`'still validated'`, prop)})
      expect(messages).toEqual(['still validated'])
    },
  )

  describe('hidden callbacks that use browser or UI code', () => {
    test.each([
      ['a browser global', 'hidden: () => window.innerWidth < 600,'],
      ['a typeof window guard', "hidden: () => typeof window !== 'undefined',"],
      ['JSX', 'hidden: () => Boolean(<span />),'],
      ['a UI import', 'hidden: () => Boolean(Card),'],
    ])(
      'reports type and field path when hidden uses %s',
      {timeout: 30_000},
      async (_name, prop) => {
        const source = `
        import {Card} from '@sanity/ui'
        export const schemaTypes = [
          {
            name: 'article',
            type: 'document',
            fields: [
              {
                name: 'secret',
                type: 'string',
                ${prop}
                validation: (rule: any) => rule.required(),
              },
            ],
          },
        ]
      `
        const res = outlineFiles({'schema.tsx': source}, 'schema.tsx')
        expect(res.projectionDiagnostics).toHaveLength(1)
        expect(res.projectionDiagnostics[0]).toMatchObject({
          code: 'IMPURE_HIDDEN_CALLBACK',
          severity: 'error',
          bindingName: 'article.secret.hidden',
        })
        expect(res.projectionDiagnostics[0].message).toContain('article.secret.hidden')

        const {dir, build} = writeFiles({'schema.tsx': source}, 'schema.tsx')
        await expect(
          buildValidationOnlyTarget({...build, strict: false, outDir: path.join(dir, 'server')}),
        ).rejects.toThrow(/IMPURE_HIDDEN_CALLBACK.*article\.secret\.hidden/s)
        await expect(
          buildStudioTarget({...build, emitWorker: true, outDir: path.join(dir, 'worker')}),
        ).rejects.toThrow(/IMPURE_HIDDEN_CALLBACK.*article\.secret\.hidden/s)

        // Studio-only build without worker keeps the hidden callback intact
        const studio = await buildStudioTarget({
          ...build,
          emitWorker: false,
          outDir: path.join(dir, 'studio'),
        })
        expect(studio.studioChunk.code).toContain('hidden')
      },
    )

    test(
      'reports nested field paths and ancestor hidden callbacks even without an explicit validation property',
      {timeout: 30_000},
      async () => {
        const {dir, build} = writeFiles({
          'envHelper.ts': `export const isCompact = () => window.innerWidth < 600\n`,
          'schema.ts': `
            import {isCompact} from './envHelper'
            export const schemaTypes = [
              {
                name: 'post',
                type: 'document',
                fields: [
                  {
                    name: 'meta',
                    type: 'object',
                    hidden: () => isCompact(),
                    fields: [
                      {
                        name: 'slug',
                        type: 'string',
                        validation: (rule: any) =>
                          rule.custom((_v: any, ctx: any) => (ctx.hidden ? true : 'required')),
                      },
                    ],
                  },
                ],
              },
            ]
          `,
        })
        await expect(
          buildValidationOnlyTarget({...build, outDir: path.join(dir, 'server')}),
        ).rejects.toThrow(/IMPURE_HIDDEN_CALLBACK.*post\.meta\.hidden/s)
      },
    )

    test(
      'keeps pure hidden callbacks working in server validation',
      {timeout: 30_000},
      async () => {
        const {dir, build} = writeFiles({
          'schema.ts': `
          export const schemaTypes = [
            {
              name: 'post',
              type: 'document',
              fields: [
                {name: 'hideSecret', type: 'boolean'},
                {
                  name: 'secret',
                  type: 'string',
                  hidden: ({document}: any) => Boolean(document?.hideSecret),
                  validation: (rule: any) =>
                    rule.custom((_v: any, ctx: any) => (ctx.hidden ? true : 'visible-error')),
                },
              ],
            },
          ]
        `,
        })
        const result = await buildValidationOnlyTarget({...build, outDir: path.join(dir, 'server')})
        const bundle = await import(result.outputPath!)
        const hiddenRes: DocumentValidationResult = await bundle.validate({
          document: {_id: 'a', _type: 'post', hideSecret: true},
          customValidation: true,
        })
        expect(hiddenRes.markers).toEqual([])
        const visibleRes: DocumentValidationResult = await bundle.validate({
          document: {_id: 'b', _type: 'post', hideSecret: false},
          customValidation: true,
        })
        expect(visibleRes.markers.map((m) => m.message)).toEqual(['visible-error'])
      },
    )
  })

  describe('buildStudioTarget JSX compilation', () => {
    test.each([
      [
        '.tsx',
        'schema.tsx',
        'export const Badge = ({label}: {label: string}) => <span>{label}</span>',
      ],
      ['.jsx', 'schema.jsx', 'export const Badge = ({label}) => <span>{label}</span>'],
    ])(
      'compiles %s schema modules to valid JS without raw JSX',
      {timeout: 30_000},
      async (_ext, entryFile, componentDef) => {
        const {dir, build} = writeFiles(
          {
            'tsconfig.json': JSON.stringify({compilerOptions: {jsx: 'preserve'}}),
            [entryFile]: `
              ${componentDef}
              export const schemaTypes = [
                {
                  name: 'doc',
                  type: 'document',
                  fields: [
                    {
                      name: 'title',
                      type: 'string',
                      components: {input: () => <Badge label="ok" />},
                      validation: (rule) => rule.required(),
                    },
                  ],
                },
              ]
            `,
          },
          entryFile,
        )
        const result = await buildStudioTarget({
          ...build,
          emitWorker: true,
          outDir: path.join(dir, 'out'),
        })
        expect(result.studioChunk.code).not.toContain('<Badge')
        expect(result.studioChunk.code).not.toContain('<span>')
        expect(result.studioChunk.code).toContain('react/jsx-runtime')
        // Verify the emitted studio.mjs actually parses and loads cleanly as ESM in Node
        const studioMod = await import(path.join(dir, 'out', result.studioChunk.fileName))
        expect(Array.isArray(studioMod.schemaTypes)).toBe(true)
        expect(studioMod.schemaTypes[0].name).toBe('doc')
      },
    )
  })

  describe('crossDatasetReference and globalDocumentReference to[].preview', () => {
    test(
      'preserves to[].preview (stripping UI prepare/icon) so validateSchema() passes with 0 errors',
      {timeout: 30_000},
      async () => {
        const {dir, build} = writeFiles(
          {
            'schema.tsx': `
            import {BookIcon} from '@sanity/icons'
            import {defineType} from 'sanity'

            const uiPreview = {
              select: {title: 'title'},
              prepare: (val: any) => ({title: val.title, media: <BookIcon />}),
            }

            const externalTarget = {
              type: 'author',
              icon: BookIcon,
              preview: {
                select: {title: 'name'},
                prepare: (val: any) => ({title: val.title, media: <BookIcon />}),
              },
            }

            export const schemaTypes = [
              defineType({
                name: 'crossRefDoc',
                type: 'document',
                fields: [
                  {
                    name: 'bookRef',
                    type: 'crossDatasetReference',
                    dataset: 'playground',
                    studioUrl: ({id}: any) => \`\${document.location.origin}/\${id}\`,
                    to: [
                      {
                        type: 'book',
                        icon: BookIcon,
                        preview: {
                          select: {title: 'title', media: 'coverImage'},
                          prepare: (val: any) => ({title: val.title, media: <BookIcon />}),
                        },
                      },
                      externalTarget,
                    ],
                  },
                  {
                    name: 'singleRef',
                    type: 'crossDatasetReference',
                    dataset: 'playground',
                    to: {
                      type: 'book',
                      preview: uiPreview,
                    },
                  },
                  {
                    name: 'globalRef',
                    type: 'globalDocumentReference',
                    resourceType: 'dataset',
                    resourceId: 'abc123.playground',
                    to: [
                      {
                        type: 'book',
                        icon: BookIcon,
                        preview: {
                          select: {title: 'title'},
                          prepare: (val: any) => ({title: val.title, media: <BookIcon />}),
                        },
                      },
                    ],
                  },
                ],
              }),
            ]
          `,
          },
          'schema.tsx',
        )

        const result = await buildValidationOnlyTarget({...build, outDir: path.join(dir, 'server')})
        expect(result.purityAudit.passed).toBe(true)
        const bundle = await import(result.outputPath!)
        const errors = groupProblems(validateSchema(bundle.schemaTypes).getTypes()).flatMap((g) =>
          g.problems.filter((p) => p.severity === 'error'),
        )
        expect(errors).toEqual([])
      },
    )
  })

  test('refuses to build rather than drop the rules of a type', {timeout: 30_000}, async () => {
    const {dir, build} = writeFiles({
      'schema.ts': reporting(`'x'`, 'customSetting: window.innerWidth,'),
    })
    await expect(
      buildValidationOnlyTarget({...build, strict: false, outDir: path.join(dir, 'server')}),
    ).rejects.toThrow(/VALIDATION_DROPPED.*'schemaTypes'.*window/s)
    await expect(
      buildStudioTarget({...build, emitWorker: true, outDir: path.join(dir, 'worker')}),
    ).rejects.toThrow(/VALIDATION_DROPPED/)
    // Without a worker nothing is projected, so nothing is lost
    const studio = await buildStudioTarget({
      ...build,
      emitWorker: false,
      outDir: path.join(dir, 'studio'),
    })
    expect(studio.studioChunk.code).toContain('customSetting')
  })

  test.each([
    ['a plain object', '(', ')'],
    ['defineType', 'defineType(', ')'],
  ])(
    'validates a type with groups and fieldsets in %s',
    {timeout: 30_000},
    async (_n, open, close) => {
      const messages = await getServerMessages({
        'schema.ts': `
        import {defineType} from 'sanity'
        export const schemaTypes = [
          ${open}{
            name: 'doc',
            type: 'document',
            groups: [{name: 'main', title: 'Main'}],
            fieldsets: [{name: 'top', title: 'Top'}],
            fields: [
              {
                name: 'title',
                type: 'string',
                group: 'main',
                fieldset: 'top',
                validation: (rule: any) => rule.custom(() => 'validated'),
              },
            ],
          }${close},
        ]
      `,
      })
      expect(messages).toEqual(['validated'])
    },
  )

  test('keeps a list of allowed values when its items have icons', {timeout: 30_000}, async () => {
    const list = `[{title: 'A', value: 'a', icon: () => window}, {title: 'B', value: 'b'}]`
    const messages = await getServerMessages({
      'schema.ts': reporting(`'custom'`, `options: {list: ${list}, layout: () => window},`),
    })
    expect(messages.toSorted()).toEqual(['Value "x" did not match any allowed values', 'custom'])
  })

  test('reports a list of allowed values that needs a browser', () => {
    const res = outlineFiles({
      'schema.ts': reporting(`'x'`, `options: {list: [{title: 'A', value: window.name}]},`),
    })
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['VALIDATION_DROPPED'])
  })

  test('names the cause when the schema itself cannot be built', {timeout: 30_000}, async () => {
    const {dir, build} = writeFiles({
      'video.ts': `
        import {defineVideoField} from 'sanity/media-library'
        const field = defineVideoField({name: 'clip'})
        export const video = {name: 'video', type: 'document', fields: [field]}
      `,
      'schema.ts': `
        import {video} from './video'
        export const schemaTypes = [video]
      `,
    })
    await expect(
      buildValidationOnlyTarget({...build, outDir: path.join(dir, 'out')}),
    ).rejects.toThrow(
      `'schemaTypes' uses 'video' from './video', which depends on 'field', which uses 'defineVideoField' from 'sanity/media-library'.`,
    )
  })

  test.each([
    ['a named re-export', `export {Input} from './Input'`],
    ['a mixed re-export', `export {Input, LIMIT} from './Input'`],
    ['a star re-export', `export * from './Input'`],
    ['a package re-export', `export {Card} from '@sanity/ui'`],
    ['an exported import', `import {Input} from './Input'\nexport {Input}`],
    ['a default-exported import', `import {Input} from './Input'\nexport default Input`],
    ['an alias of an import', `import {Input} from './Input'\nexport const Alias = Input`],
    ['a re-export through a barrel', `export {Input} from './barrel'`],
  ])('drops the UI side of %s', {timeout: 30_000}, async (_name, statement) => {
    const messages = await getServerMessages({
      'Input.tsx': UI_INPUT,
      'barrel.ts': `export * from './Input'\n`,
      'schema.ts': `${statement}\n${reporting(`'still validated'`)}`,
    })
    expect(messages).toEqual(['still validated'])
  })

  test('keeps the pure side of a mixed re-export', () => {
    const {validationOnlyCode} = outlineFiles({
      'Input.tsx': UI_INPUT,
      'schema.ts': `export {Input, LIMIT} from './Input'\n${reporting(`'x'`)}`,
    })
    expect(validationOnlyCode).toContain(`export {LIMIT} from "./Input"`)
  })

  test('handles modules that re-export each other', () => {
    const {validationOnlyCode} = outlineFiles({
      'other.ts': `export * from './schema'\nexport const other = 1\n`,
      'schema.ts': `export * from './other'\n${reporting(`'x'`)}`,
    })
    expect(validationOnlyCode).toContain(`export * from './other'`)
  })
})

describe('code that runs when an imported helper loads', () => {
  const HELPER = 'export const trim = (value: string) => value.trim()'
  const outlineHelper = (files: Record<string, string>) =>
    outlineFiles({
      ...files,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    })

  test.each([
    ['a statement', {'helper.ts': `document.title = 'x'\n${HELPER}`}],
    ['an unrelated constant', {'helper.ts': `const root = window.location.href\n${HELPER}`}],
    [
      'a function called on load',
      {'helper.ts': `const run = () => document.title\nrun()\n${HELPER}`},
    ],
    ['an immediately invoked function', {'helper.ts': `;(() => document.title)()\n${HELPER}`}],
    ['a static class field', {'helper.ts': `class A {\n  static x = window.name\n}\n${HELPER}`}],
    [
      'a module it imports',
      {
        'boot.ts': `document.title = 'x'\nexport const boot = 1\n`,
        'helper.ts': `import {boot} from './boot'\nexport const other = boot\n${HELPER}`,
      },
    ],
    [
      'a module it re-exports',
      {
        'boot.ts': `document.title = 'x'\nexport const boot = 1\n`,
        'helper.ts': `export {boot} from './boot'\n${HELPER}`,
      },
    ],
  ])('rejects a helper when %s reads a browser global', (_name, files) => {
    const res = outlineHelper(files)
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['TRANSITIVE_UNSAFE_IMPORT'])
  })

  test.each([
    ['a function nobody calls', `export const width = () => window.innerWidth`],
    ['a callback passed on', `export const later = Object.freeze({run: () => window.innerWidth})`],
    ['a typeof check', `export const isBrowser = typeof window !== 'undefined'`],
    ['a guarded read', `const w = typeof window === 'undefined' ? 0 : window.innerWidth`],
    ['a guarded block', `if (typeof document !== 'undefined') {\n  document.title = 'x'\n}`],
    ['an instance field', `class A {\n  x = window.name\n}`],
  ])('accepts a helper next to %s', (_name, code) => {
    const res = outlineHelper({'helper.ts': `${code}\n${HELPER}`})
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })

  test('keeps UI packages out of the worker', {timeout: 30_000}, async () => {
    const {dir, build} = writeFiles({
      'helper.tsx': `import {Card} from '@sanity/ui'\nexport const Box = () => <Card />\n${HELPER}`,
      'schema.ts': `import {trim} from './helper'\n${reporting('trim(value)')}`,
    })
    const result = await buildStudioTarget({
      ...build,
      emitWorker: true,
      outDir: path.join(dir, 'out'),
    })
    expect(result.workerChunk?.purityAudit).toMatchObject({passed: true})
    for (const chunk of result.sharedValidationChunks) {
      expect(chunk.purityAudit).toMatchObject({passed: true})
    }
  })
})

describe('module state shared through the generated chunk', () => {
  test.each([
    ['an object filled in later', `const STATE: any = {}\nSTATE.a = 1`, 'STATE.a', '1'],
    [
      'a map filled in a loop',
      `const STATE = new Map()\nfor (const k of ['a']) STATE.set(k, 1)`,
      `STATE.get('a')`,
      '1',
    ],
  ])(
    'shares %s between schema setup and outlined callback with matching server output',
    {timeout: 30_000},
    async (_name, code, expr, expected) => {
      const messages = await getServerMessages({'schema.ts': `${code}\n${reporting(expr)}`})
      expect(messages).toEqual([expected])
    },
  )

  test('leaves a callback in place when a binding is reassigned outside the chunk', () => {
    const res = outlineFiles({
      'schema.ts': `let STATE = 1\nexport const set = (v: number) => {\n  STATE = v\n}\n${reporting('STATE')}`,
    })
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_MODULE_INITIALIZER'])
    expect(res.diagnostics[0].bindingName).toBe('STATE')
  })

  test('leaves a callback in place when an eager declaration depends on preceding top-level setup', () => {
    const res = outlineFiles({
      'schema.ts': `const STATE: any = {}\nSTATE.a = 1\nconst SNAPSHOT = STATE.a\n${reporting('SNAPSHOT')}`,
    })
    expect(res.sites).toEqual([])
    expect(res.diagnostics.map((d) => d.code)).toEqual(['IMPURE_MODULE_INITIALIZER'])
    expect(res.diagnostics[0].bindingName).toBe('SNAPSHOT')
  })

  test('still outlines a helper with a private cache', () => {
    const res = outlineFiles({
      'schema.ts': `
        let cache: RegExp | undefined
        const getPattern = () => (cache ??= /x/)
        ${reporting('getPattern().test(value)')}
      `,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })
})

describe('export matching', () => {
  test('does not confuse an unexported local with an export of the same name', () => {
    const res = outlineFiles({
      'helper.tsx': `
        const label = () => <b>ui</b>
        const pure = (value: string) => value.trim()
        export {pure as label}
        export const Ui = label
      `,
      'schema.ts': `import {label} from './helper'\n${reporting('label(value)')}`,
    })
    expect(res.diagnostics).toEqual([])
    expect(res.sites).toHaveLength(1)
  })
})
