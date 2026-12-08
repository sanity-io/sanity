/**
 * Code that still uses a tombstoned export fails type checking, and TypeScript prints the message
 * of the tombstone's `Tombstone<…>` type in the error. Checks the built `.d.ts`, as a studio or a
 * plugin sees it, in every position a name can be used in.
 */
import path from 'node:path'

import ts from 'typescript'
import {expect, test} from 'vitest'

import {readSurface, WORKSPACE_PACKAGE_DIR} from '../tombstones/surface.mjs'

/** In the `sanity` package, so `sanity` resolves to its own build and `react` to its dependency. */
const CONSUMER = path.join(WORKSPACE_PACKAGE_DIR, '__tombstone-consumer__.tsx')

const SOURCE = `import {ArrayOfOptionsInput, defineType, useSource, ZIndexProvider} from 'sanity'
import type {ArrayItemMetadata, SourceOptions} from 'sanity'
import {withRouter} from 'sanity/router'

export const movie = defineType({
  name: 'movie',
  type: 'document',
  fields: [],
  icon: ZIndexProvider,
})
export const element = <ArrayOfOptionsInput />
export const source = useSource()
export const options: SourceOptions = {}
export const readKey = (metadata: ArrayItemMetadata) => metadata.key
export const Routed = withRouter(() => null)
`

/** `code` is the text of the line the use is on. */
const USES = [
  {position: 'value', entry: '.', name: 'ZIndexProvider', code: 'icon: ZIndexProvider,'},
  {position: 'JSX', entry: '.', name: 'ArrayOfOptionsInput', code: '<ArrayOfOptionsInput />'},
  {position: 'call', entry: '.', name: 'useSource', code: 'useSource()'},
  {position: 'type', entry: '.', name: 'SourceOptions', code: 'options: SourceOptions = {}'},
  {position: 'type', entry: '.', name: 'ArrayItemMetadata', code: 'metadata.key'},
  {position: 'call', entry: './router', name: 'withRouter', code: 'withRouter(() => null)'},
] as const

function diagnoseConsumer(): Map<number, string[]> {
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.Preserve,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.ReactJSX,
    lib: ['lib.dom.d.ts', 'lib.es2023.d.ts'],
    types: [],
  }
  const host = ts.createCompilerHost(options)
  const {getSourceFile, fileExists, readFile} = host
  host.getSourceFile = (fileName, ...rest) =>
    fileName === CONSUMER
      ? ts.createSourceFile(fileName, SOURCE, ts.ScriptTarget.ESNext, true)
      : getSourceFile(fileName, ...rest)
  host.fileExists = (fileName) => fileName === CONSUMER || fileExists(fileName)
  host.readFile = (fileName) => (fileName === CONSUMER ? SOURCE : readFile(fileName))

  const program = ts.createProgram([CONSUMER], options, host)
  const consumer = program.getSourceFile(CONSUMER)!
  const byLine = new Map<number, string[]>()
  for (const diagnostic of ts.getPreEmitDiagnostics(program, consumer)) {
    const {line} = consumer.getLineAndCharacterOfPosition(diagnostic.start ?? 0)
    const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')
    byLine.set(line, [...(byLine.get(line) ?? []), `TS${diagnostic.code}: ${text}`])
  }
  return byLine
}

test('every use of a tombstone fails type checking with its message', {timeout: 120_000}, () => {
  const surface = readSurface(WORKSPACE_PACKAGE_DIR)
  const lines = SOURCE.split('\n')
  const diagnostics = diagnoseConsumer()
  const results = USES.map(({position, entry, name, code}) => {
    const line = lines.findIndex((text) => text.includes(code))
    const message = surface[entry]?.[name]?.typeMessage
    const errors = diagnostics.get(line) ?? []
    return {
      position,
      name,
      fails: errors.length > 0,
      showsMessage: Boolean(message) && errors.some((error) => error.includes(message!)),
    }
  })
  expect(results).toEqual(
    USES.map(({position, name}) => ({position, name, fails: true, showsMessage: true})),
  )
  expect(
    [...diagnostics].filter(([line]) => !USES.some(({code}) => lines[line].includes(code))),
    'Only the tombstone uses may fail.',
  ).toEqual([])
})
