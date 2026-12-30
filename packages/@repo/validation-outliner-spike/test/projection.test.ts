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
    const TARGET = `{
      type: 'author',
      icon: () => window,
      preview: {select: {title: 'name'}, prepare: () => window},
    }`
    const referring = (to: string) => `
      export const schemaTypes = [
        {
          name: 'doc',
          type: 'document',
          fields: [{name: 'ref', type: 'crossDatasetReference', dataset: 'playground', ${to}}],
        },
      ]
    `

    test.each<[string, Record<string, string>]>([
      [
        'under a key held in a constant',
        {'schema.ts': `const TO = 'to'\nconst target = ${TARGET}\n${referring('[TO]: [target]')}`},
      ],
      [
        'in a condition',
        {'schema.ts': `const target = ${TARGET}\n${referring('to: 1 > 0 ? [target] : []')}`},
      ],
      [
        'read from an object',
        {'schema.ts': `const targets = {author: ${TARGET}}\n${referring('to: [targets.author]')}`},
      ],
      [
        'returned by a function',
        {'schema.ts': `const make = () => (${TARGET})\n${referring('to: [make()]')}`},
      ],
      [
        'in a list that is a constant',
        {
          'schema.ts': `const target = ${TARGET}\nconst list = [target]\n${referring('to: list')}`,
        },
      ],
      [
        'imported from another file',
        {
          'target.ts': `export const target = ${TARGET}`,
          'schema.ts': `import {target} from './target'\n${referring('to: [target]')}`,
        },
      ],
      [
        'in a variable with a name',
        {
          'schema.ts': `const author = {type: 'author', name: 'author', preview: {select: {title: 'name'}, prepare: () => window}}\n${referring('to: [author]')}`,
        },
      ],
      [
        'with a shorthand preview',
        {
          'schema.ts': `const preview = {select: {title: 'name'}, prepare: () => window}\n${referring(`to: [{type: 'author', preview}]`)}`,
        },
      ],
      [
        'with a preview method',
        {'schema.ts': referring(`to: [{type: 'author', preview() { return window }}]`)},
      ],
    ])('is still valid for a target %s', {timeout: 30_000}, async (_name, files) => {
      const {dir, build} = writeFiles(files)
      const result = await buildValidationOnlyTarget({...build, outDir: path.join(dir, 'out')})
      const {schemaTypes} = await import(result.outputPath!)
      const problems = groupProblems(validateSchema(schemaTypes).getTypes())
      expect(problems.flatMap((g) => g.problems.filter((p) => p.severity === 'error'))).toEqual([])
      expect(schemaTypes[0].fields[0].to[0].preview).toBeDefined()
    })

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

  describe('rules spread into a list', () => {
    const LISTS: Array<[string, (rule: string) => Record<string, string>]> = [
      ['a constant', (rule) => ({'schema.ts': `const shared = [${rule}]\n${spreading('shared')}`})],
      ['a list written in place', (rule) => ({'schema.ts': spreading(`[${rule}]`)})],
      [
        'a condition',
        (rule) => ({
          'schema.ts': `const shared = [${rule}]\n${spreading('(1 > 0 ? shared : [])')}`,
        }),
      ],
      [
        'another file',
        (rule) => ({
          'rules.ts': `export const shared = [${rule}]`,
          'schema.ts': `import {shared} from './rules'\n${spreading('shared')}`,
        }),
      ],
      [
        'a function',
        (rule) => ({'schema.ts': `const make = () => [${rule}]\n${spreading('make()')}`}),
      ],
    ]

    function spreading(list: string) {
      return `export const s = {name: 'a', type: 'string', validation: [(r: any) => r.min(1), ...${list}]}`
    }

    test.each(LISTS)('are refused when one from %s reads currentUser', (_name, getFiles) => {
      const res = outlineFiles(
        getFiles(`(r: any) => r.custom((_v: any, ctx: any) => ctx.currentUser !== null)`),
      )
      expect(res.projectionDiagnostics.map((d) => [d.code, d.bindingName])).toEqual([
        ['CONTEXT_CURRENT_USER_ACCESS', 'a.validation'],
      ])
      expect(res.validationOnlyCode).not.toContain('...')
      expect(res.sites).toHaveLength(1)
    })

    test.each(LISTS)('are kept when those from %s are safe', (_name, getFiles) => {
      const res = outlineFiles(getFiles(`(r: any) => r.max(3)`))
      expect(res.projectionDiagnostics).toEqual([])
      expect(res.validationOnlyCode).toContain('...')
    })

    test.each([
      ['they come from a package', `import {shared} from 'some-package'`],
      [
        'one comes from a package function',
        `import {make} from 'some-package'\nconst shared = [(r: any) => r.max(3), make()]`,
      ],
      ['the list changes later', `const shared: any[] = []\nshared.push((r: any) => r.max(3))`],
    ])('are refused when %s', (_name, header) => {
      const res = outlineFiles({'schema.ts': `${header}\n${spreading('shared')}`})
      expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['CONTEXT_CURRENT_USER_ACCESS'])
    })
  })

  describe('exports read from a namespace', () => {
    const NAMESPACES = [
      ['a namespace import', `import * as h from './h'`, 'h'],
      ['an alias', `import * as all from './h'\nconst h = all`, 'h'],
      ['a barrel', `import {h} from './barrel'`, 'h'],
      ['a namespace of a barrel', `import * as barrel from './barrel'`, 'barrel.h'],
    ]
    const outlineHidden = (header: string, hidden: string) =>
      outlineFiles({
        'h.ts': `export const isCompact = () => window.innerWidth < 600\nexport const isOld = () => true\n`,
        'barrel.ts': `export * as h from './h'\n`,
        'schema.ts': `${header}\nexport const s = {name: 'a', type: 'string', hidden: () => ${hidden}}`,
      })

    test.each(NAMESPACES)('are refused when removed from %s', (_name, header, object) => {
      const {projectionDiagnostics} = outlineHidden(header, `${object}.isCompact()`)
      expect(projectionDiagnostics.map((d) => [d.code, d.bindingName])).toEqual([
        ['IMPURE_HIDDEN_CALLBACK', 'a.hidden'],
      ])
      expect(projectionDiagnostics[0].message).toContain(
        `uses 'isCompact' from 'h.ts', which reads browser global 'window'`,
      )
    })

    test('are refused when destructured', () => {
      const header = `import * as h from './h'\nconst {isCompact} = h`
      const {projectionDiagnostics} = outlineHidden(header, 'isCompact()')
      expect(projectionDiagnostics.map((d) => d.code)).toEqual(['IMPURE_HIDDEN_CALLBACK'])
    })

    test.each(NAMESPACES)('are kept when %s still has them', (_name, header, object) => {
      const res = outlineHidden(header, `${object}.isOld()`)
      expect(res.projectionDiagnostics).toEqual([])
      expect(res.validationOnlyCode).toContain('isOld()')
    })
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

  test.each([
    ['as', '', ' as any'],
    ['as const', '', ' as const'],
    ['satisfies', '', ' satisfies object'],
    ['a type assertion', '<any>', ''],
    ['parentheses', '(', ')'],
  ])(
    'strips Studio-only options from values wrapped in %s',
    {timeout: 30_000},
    async (_name, open, close) => {
      const wrap = (code: string) => `${open}${code}${close}`
      const items = `[${wrap(`{title: 'A', value: 'a', icon: () => window}`)}]`
      expect(
        await getServerMessages({
          'schema.ts': reporting(
            `'custom'`,
            `options: ${wrap(`{list: ${wrap(items)}, layout: () => window}`)},`,
          ),
        }),
      ).toEqual(expect.arrayContaining(['Value "x" did not match any allowed values', 'custom']))
    },
  )

  describe('Studio-only options that are not written in place', () => {
    const options = `{list: [{title: 'A', value: 'a', icon: () => window}], layout: () => window}`

    test.each([
      ['a constant', `const shared = ${options}`, 'shared'],
      ['an alias', `const original = ${options}\nconst shared = original`, 'shared'],
      ['a wrapped constant', `const shared = ${options} satisfies object`, 'shared as any'],
      ['a spread', `const shared = ${options}`, '{...shared}'],
      ['a constant with a spread', `const a = ${options}\nconst shared = {...a}`, 'shared'],
      ['a condition', `const isOn = true\nconst shared = ${options}`, 'isOn ? shared : undefined'],
    ])('are stripped from %s', {timeout: 30_000}, async (_name, header, value) => {
      expect(
        await getServerMessages({
          'schema.ts': `${header}\n${reporting(`'custom'`, `options: ${value},`)}`,
        }),
      ).toEqual(expect.arrayContaining(['Value "x" did not match any allowed values', 'custom']))
    })

    test('are stripped from a shorthand property and a constant in a function', () => {
      const res = outlineFiles({
        'schema.ts': `const make = () => {
          const options = ${options}
          return {name: 'a', type: 'string', options}
        }
        export const s = make()`,
      })
      expect([...res.removedExports]).toEqual([])
      expect(res.validationOnlyCode).toContain(`value: 'a'`)
      expect(res.validationOnlyCode).not.toContain('window')
    })

    test('are stripped from a constant that several types use', () => {
      const res = outlineFiles({
        'schema.ts': `const options = ${options}
        export const a = {name: 'a', type: 'string', options}
        export const b = {name: 'b', type: 'string', options: {...options}}`,
      })
      expect([...res.removedExports]).toEqual([])
      expect(res.validationOnlyCode).not.toContain('window')
    })

    // What reads the constant would get another value than in the Studio
    test.each([
      ['a hidden callback reads it', '', `hidden: () => Boolean(options.layout),`],
      [
        'a hidden callback reads its alias',
        'const alias = options',
        'hidden: () => !alias.layout,',
      ],
      ['it is exported', 'export {options}', ''],
    ])('are kept when %s, which drops the type', (_name, header, extraProps) => {
      const res = outlineFiles({
        'schema.ts': `const options = ${options}
        ${header}
        export const s = {name: 's', type: 'string', ${extraProps} options}`,
      })
      expect(res.removedExports.get('s')).toMatch(/window/)
    })

    test('are refused in a shared isUnique that reads currentUser', () => {
      const res = outlineFiles({
        'schema.ts': `const options = {source: 'title', isUnique: (_: any, c: any) => c.currentUser}
        export const s = {name: 's', type: 'slug', options}`,
      })
      expect([...res.diagnostics, ...res.projectionDiagnostics].map((d) => d.code)).toEqual([
        'CONTEXT_CURRENT_USER_ACCESS',
      ])
    })
  })

  describe.each([
    ['currentUser', `({currentUser}: any) => !currentUser`],
    ['the browser', `() => window.innerWidth > 1`],
  ])('a shared group with a hidden callback that reads %s', (_name, hidden) => {
    const group = `{name: 'main', title: 'Main', hidden: ${hidden}}`

    test.each([
      ['a group', `export const shared = ${group}`, 'groups: [shared],'],
      ['a list of groups', `export const shared = [${group}]`, 'groups: shared,'],
      [
        'a group with constant keys',
        `const NAME = 'name'\nconst HIDDEN = 'hidden'\nexport const shared = {[NAME]: 'main', [HIDDEN]: ${hidden}}`,
        'groups: [shared],',
      ],
      [
        'a group with a spread',
        `const base = {name: 'main'}\nexport const shared = {...base, hidden: ${hidden}}`,
        'groups: [shared],',
      ],
      ['a fieldset', `export const shared = ${group}`, 'fieldsets: [shared],'],
      [
        'a function',
        `export const make = () => (${group})\nexport const shared = make()`,
        'groups: [shared],',
      ],
      [
        'a default export',
        `export default [${group}]\nexport const shared = []`,
        'groups: shared,',
      ],
    ])('does not fail the build when it is %s', {timeout: 30_000}, async (_kind, code, props) => {
      const type = (extra: string) => `
        import {shared} from './shared'
        export const schemaTypes = [{
          name: 'doc',
          type: 'document',
          ${extra}
          fields: [{name: 'title', type: 'string', validation: (rule: any) => rule.custom(() => 'custom')}],
        }]`
      const files = {'shared.ts': code, 'schema.ts': type(props)}
      expect(await getServerMessages(files)).toEqual(['custom'])
      expect(
        outlineFiles({'schema.ts': `${code}\n${type(props).replace(/import .*/, '')}`})
          .projectionDiagnostics,
      ).toEqual([])
    })

    test.each([
      [
        'imported',
        {'shared.ts': `export const shared = ${group}`},
        `import {shared} from './shared'`,
      ],
      ['local', {}, `const shared = ${group}`],
    ])('fails the build when a field spreads it and it is %s', async (_kind, files, header) => {
      const {dir, build} = writeFiles({
        ...files,
        'schema.ts': `${header}
          export const schemaTypes = [{
            name: 'doc',
            type: 'document',
            fields: [{type: 'string', ...shared}],
          }]`,
      })
      await expect(
        buildValidationOnlyTarget({...build, outDir: path.join(dir, 'out')}),
      ).rejects.toThrow(/'schemaTypes' (?:uses|depends on) 'shared'.*(?:currentUser|window)/)
    })

    const typeWith = (props: string, field = '') => `{
      name: 'doc',
      type: 'document',
      ${props}
      fields: [{name: 'title', type: 'string', ${field} validation: (rule: any) => rule.custom(() => 'custom')}],
    }`

    test.each([
      ['a variable', `const main = ${group}`, 'groups: [main],'],
      ['a list', `const main = ${group}\nconst groups = [main]`, 'groups,'],
      ['a function', `const getMain = () => (${group})`, 'fieldsets: [getMain()],'],
      ['a function declaration', `function getMain() { return ${group} }`, 'groups: [getMain()],'],
      [
        'an object that is spread',
        `const main = ${group}\nconst base = {groups: [main]}`,
        '...base,',
      ],
    ])(
      'does not fail the build when it is %s inside a function',
      {timeout: 30_000},
      async (_kind, code, props) => {
        const files = {
          'schema.ts': `const make = () => {
            ${code}
            return ${typeWith(props)}
          }
          export const schemaTypes = [make()]`,
        }
        expect(await getServerMessages(files)).toEqual(['custom'])
        expect(outlineFiles(files).validationOnlyCode).not.toMatch(/hidden|window|currentUser/)
      },
    )

    test.each([
      ['spreads it', '', '...main,'],
      ['spreads a copy', 'const copy = {...main}', '...copy,'],
      ['spreads what a function returns', 'const get = () => main', '...get(),'],
      ['spreads what a call was given it', 'const copy = Object.assign({}, main)', '...copy,'],
      ['spreads a changed object', 'const copy = {}\nObject.assign(copy, main)', '...copy,'],
    ])('reports the type when a field %s inside a function', (_name, code, field) => {
      const res = outlineFiles({
        'schema.ts': `export const make = () => {
          const main = ${group}
          ${code}
          return ${typeWith('groups: [main],', field)}
        }`,
      })
      expect(res.projectionDiagnostics.map((d) => d.code)).toContain('VALIDATION_DROPPED')
      expect(res.removedExports.get('make')).toMatch(/currentUser|window/)
    })

    test('reports the callback when a field uses it inside a function', () => {
      const res = outlineFiles({
        'schema.ts': `export const make = () => {
          const main = ${group}
          return ${typeWith('groups: [main],', 'hidden: main.hidden,')}
        }`,
      })
      expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['IMPURE_HIDDEN_CALLBACK'])
    })
  })

  test('names the type of a refused callback when its name is written as const', () => {
    const {projectionDiagnostics} = outlineFiles({
      'schema.ts': `export const s = {
        name: 'doc' as const,
        type: 'document' as const,
        hidden: () => window.innerWidth > 1,
      }`,
    })
    expect(projectionDiagnostics.map((d) => d.bindingName)).toEqual(['doc.hidden'])
  })

  test.each([
    ['a value', `list: [{title: 'A', value: window.name}]`],
    ['a value under a constant key', `list: [{title: 'A', [VALUE]: window.name}]`],
    ['a value under a key from a function', `list: [{title: 'A', [getKey()]: window.name}]`],
    ['a part of a value', `list: [{title: 'A', value: {_type: 'a', b: window.name}}]`],
    ['an item that is a value', `list: [{_type: 'a', b: window.name}]`],
    ['a title, which may be part of the value', `list: [{title: window.name, value: 'a'}]`],
    ['an icon of an object', `list: [{_type: 'a', value: 'a', icon: () => window}]`],
    ['a primitive item', `list: ['a', window.name]`],
    ['a list under a constant key', `[LIST]: [window.name]`],
    ['a list under a key from a function', `[getKey()]: [window.name]`],
  ])('reports a list of allowed values when %s needs a browser', (_name, options) => {
    const res = outlineFiles({
      'schema.ts': `const VALUE = 'value'
        const LIST = 'list'
        const getKey = () => VALUE
        ${reporting(`'x'`, `options: {${options}},`)}`,
    })
    expect(res.projectionDiagnostics.map((d) => d.code)).toEqual(['VALIDATION_DROPPED'])
  })

  test('keeps an allowed value when its icon has a constant key', {timeout: 30_000}, async () => {
    const list = `[{title: 'X', value: 'x', [ICON]: () => window}]`
    const code = `const ICON = 'icon'\n${reporting(`'custom'`, `options: {list: ${list}},`)}`
    expect(await getServerMessages({'schema.ts': code})).toEqual(['custom'])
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
