/**
 * Every name an entry's built JavaScript exports at runtime has to be a value in its built `.d.ts`
 * too. The d.ts bundler can emit a shared chunk's export with `type` (a class, a function), and
 * then `instanceof`, `new` or a call on that import no longer type-checks for anyone importing it.
 * A probe per entry of every package this one depends on reads each runtime name from
 * `import * as ns from '<entry>'` as a value, so a name that is type-only in the typings fails
 * with the compiler's own error. Reads the built `.d.ts` and `.js` files, so build first.
 */
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {Project} from 'ts-morph'
import ts from 'typescript'
import {expect, test} from 'vitest'

import {OPAQUE_STAR, readRuntimeExportNames} from '../export-rules/engine'

const cwd = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const {dependencies} = JSON.parse(fs.readFileSync(path.join(cwd, 'package.json'), 'utf8'))

const readFile = (file: string) => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null)

/** The built JavaScript of a package's `.` or other export, as `generate.mjs` reads it. */
function defaultTarget(target: unknown): string | null {
  if (typeof target === 'string') return target
  const value = (target as {default?: unknown} | null)?.default
  return typeof value === 'string' ? value : null
}

/** The runtime names another package provides to an entry that re-exports it with `export *`. */
function starredPackageNames(packageDir: string, entryJs: string): Set<string> {
  const names = new Set<string>()
  const source = fs.readFileSync(entryJs, 'utf8')
  for (const [, specifier] of source.matchAll(/export\s*\*\s*from\s*["']([^"'.][^"']*)["']/g)) {
    const dir = path.join(packageDir, 'node_modules', specifier!)
    const main = defaultTarget(
      JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).exports?.['.'],
    )
    if (!main) continue
    for (const name of readRuntimeExportNames(readFile, path.join(dir, main))) {
      if (name !== OPAQUE_STAR) names.add(name)
    }
  }
  return names
}

function runtimeNamesByEntry(): Map<string, string[]> {
  const project = new Project({skipAddingFilesFromTsConfig: true})
  const entries = new Map<string, string[]>()
  for (const packageName of Object.keys(dependencies)) {
    const packageDir = path.dirname(
      fs.realpathSync(path.join(cwd, 'node_modules', packageName, 'package.json')),
    )
    const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'))
    for (const [subpath, target] of Object.entries(manifest.exports ?? {})) {
      const js = defaultTarget(target)
      if (!js?.endsWith('.js')) continue
      const entryJs = path.join(packageDir, js)
      const dts = entryJs.replace(/\.js$/, '.d.ts')
      if (!fs.existsSync(dts)) throw new Error(`${dts} is missing. Build ${packageName} first.`)
      const runtime = readRuntimeExportNames(readFile, entryJs)
      const starred = runtime.has(OPAQUE_STAR)
        ? starredPackageNames(packageDir, entryJs)
        : new Set<string>()
      const declared = project.addSourceFileAtPath(dts).getExportedDeclarations().keys()
      entries.set(
        path.posix.join(packageName, subpath),
        [...declared].filter(
          (name) => name !== 'default' && (runtime.has(name) || starred.has(name)),
        ),
      )
    }
  }
  return entries
}

test('every runtime export is a value in the built typings', {timeout: 120_000}, () => {
  const probes = new Map(
    [...runtimeNamesByEntry()].map(([entry, names], index) => [
      path.join(cwd, `runtime-values-probe-${index}.ts`),
      {entry, names},
    ]),
  )

  const config = ts.readConfigFile(path.join(cwd, 'tsconfig.json'), ts.sys.readFile)
  const {options} = ts.parseJsonConfigFileContent(config.config, ts.sys, cwd)
  const sources = new Map(
    [...probes].map(([file, {entry, names}]) => [
      file,
      [`import * as ns from '${entry}'`, ...names.map((name) => `ns.${name}`)].join('\n'),
    ]),
  )
  const host = ts.createCompilerHost(options)
  const {getSourceFile, fileExists, readFile: hostReadFile} = host
  host.fileExists = (file) => sources.has(file) || fileExists(file)
  host.readFile = (file) => sources.get(file) ?? hostReadFile(file)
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
