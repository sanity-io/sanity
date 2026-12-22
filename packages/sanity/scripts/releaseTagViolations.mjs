import {randomUUID} from 'node:crypto'
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'

import {checkTsdoc} from '@sanity/tsdown-config/tsdoc'

export const MESSAGE_ID = 'ae-incompatible-release-tags'

const MESSAGE_PATTERN =
  /^The symbol "(?<symbol>.+?)" is marked as @\w+, but its signature references "(?<referenced>.+?)" which is marked as @\w+$/

const DECLARATION_PATTERN = /^(?:export )?(?:declare )?(?:abstract )?\w+ (?<name>[\w$]+)/

const EXPORT_STATEMENT_PATTERN = /^export\b.*$/gm
const EXPORT_LIST_PATTERN = /^export (?:type )?\{(?<names>[^}]*)\}/gm
// Declarations from other packages are external to API Extractor, which never checks their tags
const EXTERNAL_STAR_EXPORT_PATTERN = /^export (?:type )?\* from "(?![./])[^"]+";?$/gm
const EXPORT_DECLARATION_PATTERN =
  /^export (?:declare )?(?:abstract )?(?:const|let|var|function|class|enum|namespace|type|interface) (?<name>[\w$]+)/gm

const ALIAS_SUFFIX = '__releaseTagsAlias'
const ALIAS_PATTERN = new RegExp(`${ALIAS_SUFFIX}\\d+`, 'g')

/**
 * The names a built entry declaration file exports. tsdown emits a small set of statement shapes,
 * and any other `export` statement throws instead of being skipped, so no export goes unchecked.
 */
function listExportedNames(dtsFile) {
  const source = readFileSync(dtsFile, 'utf8')
  const names = []
  const recognized = new Set()
  for (const match of source.matchAll(EXPORT_LIST_PATTERN)) {
    recognized.add(match.index)
    for (const specifier of match.groups.names.split(',')) {
      const exported = specifier
        .trim()
        .replace(/^type /, '')
        .split(/\s+as\s+/)
        .at(-1)
      if (exported) names.push(exported)
    }
  }
  for (const match of source.matchAll(EXTERNAL_STAR_EXPORT_PATTERN)) {
    recognized.add(match.index)
  }
  for (const match of source.matchAll(EXPORT_DECLARATION_PATTERN)) {
    recognized.add(match.index)
    names.push(match.groups.name)
  }
  const unrecognized = [...source.matchAll(EXPORT_STATEMENT_PATTERN)].filter(
    (match) => !recognized.has(match.index),
  )
  if (unrecognized.length > 0) {
    throw new Error(
      `Unrecognized export statement(s) in ${dtsFile}:\n${unrecognized.map(([line]) => `  ${line}`).join('\n')}`,
    )
  }
  return names
}

/**
 * Writes one declaration file that re-exports every export of every entry, so API Extractor treats
 * a declaration as exported when any entry exports it. A name exported by more than one entry is
 * re-exported again under an alias, which `removeAliases` maps back.
 */
function writeCombinedEntry(entryDtsFiles, dir) {
  const seen = new Set()
  let aliasCount = 0
  const statements = entryDtsFiles.map((dtsFile) => {
    const specifiers = listExportedNames(dtsFile).map((name) => {
      if (!seen.has(name)) {
        seen.add(name)
        return name
      }
      return `${name} as ${name}${ALIAS_SUFFIX}${aliasCount++}`
    })
    const specifier = JSON.stringify(dtsFile.replace(/\.d\.ts$/, '.js'))
    return `export {${specifiers.join(', ')}} from ${specifier}\n`
  })
  const combinedEntry = path.join(dir, `releaseTags-${randomUUID()}.d.ts`)
  writeFileSync(combinedEntry, statements.join(''))
  return combinedEntry
}

function removeAliases(text) {
  return text.replace(ALIAS_PATTERN, '')
}

// Chunk file names carry content hashes, so the key names the enclosing top-level declaration instead
function findOwner(message) {
  const lines = readFileSync(message.sourceFilePath, 'utf8').split('\n')
  const owner = lines
    .slice(0, message.sourceFileLine)
    .map((line) => DECLARATION_PATTERN.exec(line)?.groups.name)
    .findLast((name) => name !== undefined)
  if (owner === undefined) {
    throw new Error(`Could not find the declaration enclosing ${message.text}`)
  }
  return owner
}

function toViolation(message) {
  const match = MESSAGE_PATTERN.exec(message.text)
  if (match === null) throw new Error(`Unexpected ${MESSAGE_ID} message: ${message.text}`)
  const symbol = removeAliases(match.groups.symbol)
  const referenced = removeAliases(match.groups.referenced)
  const owner = findOwner(message)
  return `${owner === symbol ? symbol : `${owner}.${symbol}`} -> ${referenced}`
}

const errorsOnlyLogger = {log() {}, warn() {}, error: console.error}

/**
 * Runs API Extractor over the built entry declaration files of a package and returns its
 * `ae-incompatible-release-tags` findings, keyed as `symbol -> referenced type` (members as
 * `Owner.member -> referenced type`), with the message text as the value.
 *
 * A referenced declaration counts when any of the entries exports it, not only the entry that
 * exports the referencing declaration. A declaration no entry exports never counts: API Extractor
 * reports it as `ae-forgotten-export`, which `checkTsdoc` turns off.
 */
export async function findReleaseTagViolations({cwd, entryDtsFiles, tsconfig}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'sanity-release-tags-'))
  try {
    const {messages} = await checkTsdoc({
      cwd,
      entryDtsFiles: [writeCombinedEntry(entryDtsFiles, dir)],
      tsconfig,
      outDir: 'lib',
      logger: errorsOnlyLogger,
      // `checkTsdoc` throws on any error-level message, which would skip the allow list, so the
      // caller decides what fails and every rule that defaults to `error` is lowered
      rules: {
        [MESSAGE_ID]: 'warn',
        'ae-missing-release-tag': 'off',
        'tsdoc-undefined-tag': 'off',
      },
    })

    return new Map(
      messages
        .filter((message) => message.messageId === MESSAGE_ID)
        .map((message) => [toViolation(message), removeAliases(message.text)]),
    )
  } finally {
    rmSync(dir, {recursive: true, force: true})
  }
}
