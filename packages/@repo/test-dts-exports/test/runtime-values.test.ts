/**
 * Every name an entry's built JavaScript exports at runtime has to be a value in its built `.d.ts`
 * too. The d.ts bundler can emit a shared chunk's export with `type` (a class, a function), and
 * then `instanceof`, `new` or a call on that import no longer type-checks for anyone importing it.
 * A probe per entry reads each runtime name from `import * as ns from '<entry>'` as a value, so a
 * name that is type-only in the typings fails with the compiler's own error. Reads the built
 * `.d.ts` and `.js` files, so build `sanity` first.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import ts from 'typescript'
import {expect, test} from 'vitest'

import {readBuiltPackage, REPO_ROOT} from '../export-rules/check'
import {OPAQUE_STAR, readRuntimeExportNames} from '../export-rules/engine'

const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sanityDir = path.join(REPO_ROOT, 'packages/sanity')

const readAbsolute = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null)

/** The runtime names another package provides to an entry that re-exports it with `export *`. */
function starredPackageNames(entryJs: string): Set<string> {
  const names = new Set<string>()
  const source = fs.readFileSync(path.join(sanityDir, entryJs), 'utf8')
  for (const [, specifier] of source.matchAll(/export\s*\*\s*from\s*["']([^"'.][^"']*)["']/g)) {
    const pkgDir = path.join(sanityDir, 'node_modules', specifier!)
    const exportsField = JSON.parse(fs.readFileSync(path.join(pkgDir, 'package.json'), 'utf8'))
      .exports?.['.']
    const main = typeof exportsField === 'string' ? exportsField : exportsField?.default
    if (typeof main !== 'string') continue
    for (const name of readRuntimeExportNames(readAbsolute, path.join(pkgDir, main))) {
      if (name !== OPAQUE_STAR) names.add(name)
    }
  }
  return names
}

test('every runtime export is a value in the built typings', {timeout: 120_000}, () => {
  const probes = new Map<string, {entry: string; names: string[]}>()
  for (const [entry, {exports, js, runtime}] of readBuiltPackage().entries) {
    const starred = runtime.has(OPAQUE_STAR) ? starredPackageNames(js) : new Set<string>()
    const names = exports
      .filter(({name, tombstone}) => !tombstone && name !== 'default')
      .map(({name}) => name)
      .filter((name) => runtime.has(name) || starred.has(name))
    probes.set(path.join(cwd, `runtime-values-probe-${probes.size}.ts`), {entry, names})
  }

  const config = ts.readConfigFile(path.join(cwd, 'tsconfig.json'), ts.sys.readFile)
  const {options} = ts.parseJsonConfigFileContent(config.config, ts.sys, cwd)
  const sources = new Map(
    [...probes].map(([file, {entry, names}]) => [
      file,
      [`import * as ns from '${entry}'`, ...names.map((name) => `ns.${name}`)].join('\n'),
    ]),
  )
  const host = ts.createCompilerHost(options)
  const {getSourceFile, fileExists, readFile} = host
  host.fileExists = (file) => sources.has(file) || fileExists(file)
  host.readFile = (file) => sources.get(file) ?? readFile(file)
  host.getSourceFile = (file, language, ...rest) => {
    const text = sources.get(file)
    return text === undefined
      ? getSourceFile(file, language, ...rest)
      : ts.createSourceFile(file, text, language)
  }
  const program = ts.createProgram([...sources.keys()], {...options, noEmit: true}, host)

  const typeOnly = [...probes].flatMap(([file, {entry, names}]) =>
    ts
      .getPreEmitDiagnostics(program, program.getSourceFile(file))
      .filter((diagnostic) => diagnostic.file?.fileName === file && diagnostic.start !== undefined)
      .map((diagnostic) => {
        const {line} = diagnostic.file!.getLineAndCharacterOfPosition(diagnostic.start!)
        return `${entry}: ${names[line - 1]} (${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')})`
      }),
  )
  expect(typeOnly).toEqual([])
})
