// @vitest-environment node
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import {afterEach, describe, expect, test} from 'vitest'

import {kitImportFor, portImports, readKitNames} from '../port-imports.mjs'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '../../../..')
const SCRIPT = path.resolve(import.meta.dirname, '../port-imports.mjs')
const KIT_NAMES = new Set(['Text', 'Flex', 'Card', 'Button', 'useToast', 'rem', 'ToastParams'])

/** A file deep inside the package, like most call sites. */
const STUDIO_FILE = path.join(PACKAGE_DIR, 'src/core/form/inputs/Thing/Thing.tsx')

function port(code: string, file = STUDIO_FILE, kitNames: ReadonlySet<string> = KIT_NAMES) {
  return portImports(code, {file, kitNames})
}

describe('portImports', () => {
  test('moves the names the kit exports, from every source, into one import', () => {
    const result = port(
      [
        `import {Card, Stack, useToast} from '@sanity/ui'`,
        `import {Text, Flex} from 'ui5'`,
        `import {rem} from '@sanity/ui/theme'`,
        ``,
        `export const a = 1`,
        ``,
      ].join('\n'),
    )

    expect(result.changed).toBe(true)
    expect(result.moved).toEqual(['Card', 'useToast', 'Text', 'Flex', 'rem'])
    expect(result.kept).toEqual(['Stack'])
    expect(result.code).toBe(
      [
        `import {Card, Flex, rem, Text, useToast} from '../../../../ui-kit'`,
        `import {Stack} from '@sanity/ui'`,
        ``,
        `export const a = 1`,
        ``,
      ].join('\n'),
    )
  })

  test('keeps `type` modifiers on declarations and on single names', () => {
    const result = port(
      [
        `import type {ToastParams} from '@sanity/ui/toast'`,
        `import {type Card, Text} from 'ui5'`,
        `import type {Theme} from '@sanity/ui'`,
        ``,
      ].join('\n'),
    )

    expect(result.code).toBe(
      [
        `import {type Card, Text, type ToastParams} from '../../../../ui-kit'`,
        `import type {Theme} from '@sanity/ui'`,
        ``,
      ].join('\n'),
    )
  })

  test('keeps the local name of an alias, and imports a name once per local name', () => {
    const result = port(
      [`import {Text as UiText} from '@sanity/ui'`, `import {Text} from 'ui5'`, ``].join('\n'),
    )

    expect(result.code).toBe(`import {Text, Text as UiText} from '../../../../ui-kit'\n`)
  })

  test('drops the restricted-import suppression of a declaration it moves entirely', () => {
    const result = port(
      [
        `import {`,
        `  // oxlint-disable-next-line no-restricted-imports`,
        `  Button,`,
        `} from '@sanity/ui'`,
        ``,
        `// oxlint-disable-next-line no-restricted-imports`,
        `import {Stack} from '@sanity/ui'`,
        ``,
      ].join('\n'),
    )

    expect(result.code).toBe(
      [
        `import {Button} from '../../../../ui-kit'`,
        ``,
        `// oxlint-disable-next-line no-restricted-imports`,
        `import {Stack} from '@sanity/ui'`,
        ``,
      ].join('\n'),
    )
  })

  test('removes a suppression comment that sits above a declaration it moves entirely', () => {
    const result = port(
      [
        `// oxlint-disable-next-line no-restricted-imports`,
        `import {Button} from '@sanity/ui'`,
        `import {useState} from 'react'`,
        ``,
      ].join('\n'),
    )

    expect(result.code).toBe(
      [`import {Button} from '../../../../ui-kit'`, `import {useState} from 'react'`, ``].join(
        '\n',
      ),
    )
  })

  test('merges into an import from the kit the file already has', () => {
    const result = port(
      [
        `import {Button} from '../../../../ui-kit'`,
        `import {Text} from 'ui5'`,
        `import {Stack} from 'ui5'`,
        ``,
      ].join('\n'),
    )

    expect(result.code).toBe(
      [`import {Button, Text} from '../../../../ui-kit'`, `import {Stack} from 'ui5'`, ``].join(
        '\n',
      ),
    )
  })

  test('is idempotent', () => {
    const once = port(`import {Card, Stack} from '@sanity/ui'\n`)
    const twice = port(once.code)

    expect(twice.changed).toBe(false)
    expect(twice.code).toBe(once.code)
  })

  test('leaves a file without kit names untouched', () => {
    const code = `import {Stack, Inline} from '@sanity/ui'\nimport {useState} from 'react'\n`
    const result = port(code)

    expect(result).toMatchObject({changed: false, code, moved: [], kept: ['Stack', 'Inline']})
  })

  test('leaves side-effect, default and namespace imports, and reports what it cannot port', () => {
    const code = [
      `import 'ui5/styles.css'`,
      `import * as ui from '@sanity/ui'`,
      `import {Text} from 'ui5'`,
      `export {Card} from '@sanity/ui'`,
      `vi.mock('@sanity/ui/toast', () => ({}))`,
      `const lazy = () => import('ui5')`,
      ``,
    ].join('\n')
    const result = port(code)

    expect(result.code).toContain(`import 'ui5/styles.css'`)
    expect(result.code).toContain(`import * as ui from '@sanity/ui'`)
    expect(result.code).toContain(`import {Text} from '../../../../ui-kit'`)
    expect(result.manual).toEqual([
      '@sanity/ui/toast: vi.mock',
      '@sanity/ui: has a default or namespace import, port it by hand',
      '@sanity/ui: re-exported',
      'ui5: dynamic import',
    ])
  })

  test('does not touch other packages that merely contain the name', () => {
    const code = `import {Card} from '@sanity/ui-extra'\nimport {Text} from 'ui5-extras'\n`

    expect(port(code).changed).toBe(false)
  })

  test('outside packages/sanity, imports the internals entry and leaves a TODO', () => {
    const result = port(
      `import {Card, Stack} from '@sanity/ui'\n`,
      path.join(PACKAGE_DIR, '../@sanity/vision/src/Thing.tsx'),
    )

    expect(result.code).toBe(
      [
        `// TODO(ui-kit): import from the kit once it has an entry this package can reach`,
        `import {Card} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'`,
        `import {Stack} from '@sanity/ui'`,
        ``,
      ].join('\n'),
    )
  })

  test('replaces the declaration of a name the kit exports even when it is the only one', () => {
    const result = port(`import {Card} from '@sanity/ui'\nexport const a = Card\n`)

    expect(result.code).toBe(`import {Card} from '../../../../ui-kit'\nexport const a = Card\n`)
  })
})

describe('kitImportFor', () => {
  test('is relative to the importing file', () => {
    expect(kitImportFor(path.join(PACKAGE_DIR, 'src/index.ts')).specifier).toBe('./ui-kit')
    expect(kitImportFor(path.join(PACKAGE_DIR, 'src/ui-kit/toast/Toast.tsx')).specifier).toBe('..')
    expect(kitImportFor(path.join(PACKAGE_DIR, 'test/testUtils/TestProvider.tsx')).specifier).toBe(
      '../../src/ui-kit',
    )
  })
})

describe('readKitNames', () => {
  test('reads the names the kit index exports, through its areas', () => {
    const names = readKitNames()

    expect(names).toContain('useToast')
    expect(names).toContain('ToastProvider')
    expect(names).toContain('useClickOutsideEvent')
    expect(names).toContain('ErrorBoundary')
    expect(names).toContain('resolveProps')
    expect(names).not.toContain('Toast')
    expect(names).not.toContain('studioTheme')
  })
})

describe('command line', () => {
  const dirs: string[] = []
  afterEach(() => {
    for (const dir of dirs.splice(0)) fs.rmSync(dir, {recursive: true, force: true})
  })

  function tempFile(code: string): string {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'port-imports-'))
    dirs.push(dir)
    const file = path.join(dir, 'Thing.tsx')
    fs.writeFileSync(file, code)
    return file
  }

  test('--dry-run reports the change and writes nothing', () => {
    const code = `import {Card, Stack} from '@sanity/ui'\n`
    const file = tempFile(code)

    const output = execFileSync(
      process.execPath,
      [SCRIPT, '--dry-run', '--kit-names', 'Card', file],
      {encoding: 'utf8'},
    )

    expect(output).toContain('would change')
    expect(output).toContain('moved: Card')
    expect(output).toContain('kept (not in the kit): Stack')
    expect(fs.readFileSync(file, 'utf8')).toBe(code)
  })

  test('writes the new imports without --dry-run', () => {
    const file = tempFile(`import {Card, Stack} from '@sanity/ui'\n`)

    const output = execFileSync(process.execPath, [SCRIPT, '--json', '--kit-names', 'Card', file], {
      encoding: 'utf8',
    })

    expect(JSON.parse(output)).toMatchObject({written: true, changed: true, moved: ['Card']})
    expect(fs.readFileSync(file, 'utf8')).toContain(
      `import {Card} from 'sanity/_dangerously_use_private_internals_that_do_not_follow_semver'`,
    )
  })
})
