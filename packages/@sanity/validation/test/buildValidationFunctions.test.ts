import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

import {afterEach, beforeEach, describe, expect, it} from 'vitest'

import {buildValidationFunctions} from '../src/build'

const schema = (max: number) => `
import {DocumentTextIcon} from '@sanity/icons'
import {defineType} from 'sanity'

const isShouting = (value) => value === value.toUpperCase()

export const schemaTypes = [
  defineType({
    name: 'article',
    type: 'document',
    icon: DocumentTextIcon,
    fields: [
      {
        name: 'title',
        type: 'string',
        validation: (rule) => [
          rule.required().max(${max}),
          rule.custom((value) => (value && isShouting(value) ? 'No shouting' : true)),
        ],
      },
    ],
    preview: {select: {title: 'title'}, prepare: ({title}) => ({title, media: <b />})},
  }),
]
`

let dir: string

// Outside the repository, where none of the packages the schema imports are installed
beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'sanity-validation-build-'))
})

afterEach(() => rm(dir, {recursive: true, force: true}))

async function build(source: string) {
  const file = path.join(dir, 'schema.tsx')
  await writeFile(file, source)
  return buildValidationFunctions({schema: file, outDir: path.join(dir, 'functions')})
}

describe('buildValidationFunctions', {timeout: 60_000}, () => {
  it('builds Functions that run the rules in a Studio schema', async () => {
    const {functions, schemaVersion} = await build(schema(10))

    const entry = pathToFileURL(path.join(functions['validate-on-demand'], 'index.js')).href
    const {handler} = await import(/* @vite-ignore */ entry)
    const response = await handler({
      context: {clientOptions: {projectId: 'abc', dataset: 'production', token: 'secret'}},
      event: {
        data: {
          documents: ['HELLO', 'Hello', 'Hello there everyone'].map((title) => ({
            value: {_type: 'article', title},
          })),
        },
      },
    })

    expect(response).toMatchObject({
      schemaVersion,
      results: [
        {status: 'invalid', checks: [{status: 'valid'}, {status: 'invalid'}]},
        {status: 'valid', checks: [{status: 'valid'}, {status: 'valid'}]},
        {status: 'invalid', checks: [{status: 'invalid'}, {status: 'valid'}]},
      ],
    })
    await expect(
      readFile(path.join(functions['validate-on-write'], 'index.js'), 'utf8'),
    ).resolves.toContain('No shouting')
  })

  it('gives the same rules the same version, and other rules another one', async () => {
    const first = await build(schema(10))
    const second = await build(schema(10))
    const changed = await build(schema(11))

    expect(second.schemaVersion).toBe(first.schemaVersion)
    expect(changed.schemaVersion).not.toBe(first.schemaVersion)
  })

  it('does not depend on the order the schema files are loaded in', async () => {
    await writeFile(
      path.join(dir, 'author.ts'),
      `export const author = {
        name: 'author',
        type: 'document',
        fields: [{name: 'name', type: 'string', validation: (rule) => rule.custom(() => true)}],
      }`,
    )
    const source = schema(10).replace('schemaTypes = [', 'schemaTypes = [author,')
    const {functions} = await build(`import {author} from './author'\n${source}`)

    const code = await readFile(path.join(functions['validate-on-demand'], 'index.js'), 'utf8')
    const files = [...code.matchAll(/\\"file\\":\\"([^"\\]+)\\"/g)].map(([, file]) => file)
    // The entry is always loaded first
    expect(files).toEqual(['author.ts', 'schema.tsx'])
  })

  it('fails when a rule needs a package that is not installed', async () => {
    const source = `import {check} from 'not-installed'\n${schema(10).replace('isShouting(value)', 'check(value)')}`

    await expect(build(source)).rejects.toThrow('not-installed')
  })
})
