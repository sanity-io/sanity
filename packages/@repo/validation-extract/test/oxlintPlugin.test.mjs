import {execFile} from 'node:child_process'
import * as fs from 'node:fs/promises'
import {createRequire} from 'node:module'
import * as os from 'node:os'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

import {RuleTester} from 'oxlint/plugins-dev'
import {describe, expect, it} from 'vitest'

import plugin from '../src/lint/oxlintPlugin.mjs'

const execFileAsync = promisify(execFile)

RuleTester.describe = describe
RuleTester.it = it

const ts = (code) => ({code, filename: 'article.validation.ts'})

const tester = new RuleTester()

tester.run('ui-free-imports', plugin.rules['ui-free-imports'], {
  valid: [
    ts(`import {defineValidationModule} from '@repo/validation-extract/runtime'`),
    ts(`import type {Rule, SanityDocument} from 'sanity'`),
    ts(`import {type StringRule} from 'sanity'`),
    ts(`import type {CardProps} from '@sanity/ui'`),
    ts(`export type {ValidationContext} from '@sanity/types'`),
    ts(`import {isSlugUniqueInDataset} from './shared/validators'`),
  ],
  invalid: [
    {
      ...ts(`import {useState} from 'react'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import {Card} from '@sanity/ui'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import {DocumentTextIcon} from '@sanity/icons'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import {defineField} from 'sanity'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import {structureTool} from 'sanity/structure'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import './article.css'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`import {CustomInput} from './CustomHeadlineInput.tsx'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`export {Button} from '@sanity/ui'`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      ...ts(`const mod = await import('@sanity/ui')`),
      errors: [{messageId: 'bannedImport'}],
    },
    {
      code: `export const El = () => <div />`,
      filename: 'bad.validation.tsx',
      errors: [{messageId: 'bannedJsx'}],
    },
  ],
})

tester.run('no-current-user', plugin.rules['no-current-user'], {
  valid: [
    ts(`export const rule = (val, ctx) => Boolean(ctx.document?._id) || 'Missing ID'`),
    ts(`export const rule = (val, {document, parent}) => document?.title === parent?.label`),
    ts(`type AllowedTypeOnly = { currentUser?: string }`),
  ],
  invalid: [
    {
      ...ts(`export const rule = (val, ctx) => (ctx.currentUser?.id ? true : 'Denied')`),
      errors: [{messageId: 'currentUser'}],
    },
    {
      ...ts(`export const rule = (val, {currentUser}) => (currentUser ? true : 'Denied')`),
      errors: [{messageId: 'currentUser'}],
    },
    {
      ...ts(`export const rule = (val, ctx) => Boolean(ctx['currentUser'])`),
      errors: [{messageId: 'currentUser'}],
    },
    {
      ...ts(`export const rule = (val, {'currentUser': user}) => Boolean(user)`),
      errors: [{messageId: 'currentUser'}],
    },
  ],
})

tester.run('no-browser-globals', plugin.rules['no-browser-globals'], {
  valid: [
    // Shadowing `document` as destructured validation context parameter must NOT trigger!
    ts(`export const rule = (val, {document}) => (document?.status === 'published' ? true : 'No')`),
    ts(
      `export const rule = (val, ctx) => { const document = ctx.document; return Boolean(document) }`,
    ),
    ts(`export const rule = async (url) => (await fetch(url)).ok`),
    ts(
      `export const rule = (val) => typeof val === 'string' && new URL(val).protocol === 'https:'`,
    ),
    ts(`export const obj = { location: 'nyc', window: 'front' }`),
    ts(`export const readProp = (ctx) => ctx.location`),
    ts(`export class Holder { document = 1; window() { return 2 } }`),
    ts(`const w = 1; export {w as window}`),
    ts(`export {window} from './other.js'`),
    ts(`export * as window from './other.js'`),
    ts(`export const rule = (document) => { ({document} = {document}); return document }`),
  ],
  invalid: [
    {
      ...ts(`declare const window: unknown; export const o = () => window`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export const rule = (ctx) => { ({document} = ctx); return 1 }`),
      errors: [{messageId: 'browserGlobal', data: {name: 'document'}}],
    },
    {
      ...ts(`export const rule = (ctx) => { [window] = ctx; return 1 }`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export {window}`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export {window as w}`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export const rule = () => window!.origin`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export const rule = () => (window satisfies unknown)`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export const rule = () => window.location.href ? true : 'No'`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
    {
      ...ts(`export const rule = () => document.querySelector('#root') ? true : 'No'`),
      errors: [{messageId: 'browserGlobal', data: {name: 'document'}}],
    },
    {
      ...ts(`export const rule = () => localStorage.getItem('k') ? true : 'No'`),
      errors: [{messageId: 'browserGlobal', data: {name: 'localStorage'}}],
    },
    {
      ...ts(`export const rule = (ctx) => { const { a = window.origin } = ctx; return a }`),
      errors: [{messageId: 'browserGlobal', data: {name: 'window'}}],
    },
  ],
})

describe('oxlint CLI integration', () => {
  it('flags invalid *.validation.ts files and passes clean fixture *.validation.ts files via oxlint CLI', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'sanity-val-oxlint-'))
    const pluginPath = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '../src/lint/oxlintPlugin.mjs',
    )
    const studioFixturesDir = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      './fixtures/studio',
    )

    const require = createRequire(import.meta.url)
    const oxlintBin = path.join(path.dirname(require.resolve('oxlint/package.json')), 'bin/oxlint')

    const config = {
      jsPlugins: [{name: '@repo/validation-boundary', specifier: pluginPath}],
      overrides: [
        {
          files: ['**/*.validation.{ts,mts,js,mjs}'],
          rules: {
            '@repo/validation-boundary/ui-free-imports': 'error',
            '@repo/validation-boundary/no-current-user': 'error',
            '@repo/validation-boundary/no-browser-globals': 'error',
          },
        },
      ],
    }

    const configPath = path.join(tmpDir, '.oxlintrc.json')
    await fs.writeFile(configPath, JSON.stringify(config), 'utf8')

    // 1. Copy clean validation fixtures and verify oxlint passes with 0 errors
    const cleanFile = path.join(tmpDir, 'clean.validation.ts')
    await fs.writeFile(
      cleanFile,
      [
        `import type {Rule} from 'sanity'`,
        `export const valid = (r: Rule, {document}: {document?: {status?: string}}) => document?.status === 'published'`,
      ].join('\n'),
      'utf8',
    )

    const cleanResult = await execFileAsync(process.execPath, [
      oxlintBin,
      '--disable-nested-config',
      '-c',
      configPath,
      cleanFile,
      path.join(studioFixturesDir, 'article.validation.ts'),
      path.join(studioFixturesDir, 'author.validation.ts'),
      path.join(studioFixturesDir, 'seoFields.validation.ts'),
    ])
    expect(cleanResult.stderr).not.toContain('Found 1 error')

    // 2. Write violating file and verify oxlint catches all 3 rules
    const badFile = path.join(tmpDir, 'bad.validation.ts')
    await fs.writeFile(
      badFile,
      [
        `import {Card} from '@sanity/ui'`,
        `export const bad = (v: unknown, {currentUser}: {currentUser?: unknown}) => Boolean(Card && currentUser && window.location)`,
      ].join('\n'),
      'utf8',
    )

    let failed = false
    let combinedOutput = ''
    try {
      await execFileAsync(process.execPath, [
        oxlintBin,
        '--disable-nested-config',
        '-c',
        configPath,
        badFile,
      ])
    } catch (err) {
      failed = true
      combinedOutput = `${err?.stdout ?? ''}\n${err?.stderr ?? ''}`
    }

    expect(failed).toBe(true)
    expect(combinedOutput).toContain('ui-free-imports')
    expect(combinedOutput).toContain('no-current-user')
    expect(combinedOutput).toContain('no-browser-globals')

    await fs.rm(tmpDir, {recursive: true, force: true})
  })
})
