/**
 * Fails when an exported declaration references a type with a narrower release tag than its own
 * (API Extractor's `ae-incompatible-release-tags`), for example a `@public` function taking a
 * `@beta` options type. Runs against the built `lib/*.d.ts`, so build the package first.
 *
 * Usage (from `packages/sanity`): node scripts/checkReleaseTags.mjs
 */
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {checkTsdoc} from '@sanity/tsdown-config/tsdoc'

import {ALLOWED} from './releaseTagAllowList.mjs'

const PACKAGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

const MESSAGE_ID = 'ae-incompatible-release-tags'

const MESSAGE_PATTERN =
  /^The symbol "(?<symbol>.+?)" is marked as @\w+, but its signature references "(?<referenced>.+?)" which is marked as @\w+$/

const DECLARATION_PATTERN = /^(?:export )?(?:declare )?(?:abstract )?\w+ (?<name>[\w$]+)/

function listEntryDtsFiles() {
  const {publishConfig} = JSON.parse(readFileSync(path.join(PACKAGE_DIR, 'package.json'), 'utf8'))
  const dtsFiles = Object.values(publishConfig.exports)
    .map((target) => (typeof target === 'string' ? target : target.types))
    .filter((target) => target?.startsWith('./lib/'))
    .map((target) => path.join(PACKAGE_DIR, target.replace(/\.js$/, '.d.ts')))
  const missing = [...new Set(dtsFiles).difference(new Set(dtsFiles.filter(existsSync)))]
  if (missing.length > 0) {
    throw new Error(
      `Entry declaration file(s) from publishConfig.exports not found, build the package first:\n${missing.map((dtsFile) => `  ${path.relative(PACKAGE_DIR, dtsFile)}`).join('\n')}`,
    )
  }
  return dtsFiles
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
  const {symbol, referenced} = match.groups
  const owner = findOwner(message)
  return `${owner === symbol ? symbol : `${owner}.${symbol}`} -> ${referenced}`
}

const errorsOnlyLogger = {log() {}, warn() {}, error: console.error}

const {messages} = await checkTsdoc({
  cwd: PACKAGE_DIR,
  entryDtsFiles: listEntryDtsFiles(),
  tsconfig: 'tsconfig.lib.json',
  outDir: 'lib',
  logger: errorsOnlyLogger,
  // `checkTsdoc` throws on any error-level message, which would skip the allow list, so this
  // script decides what fails and every rule that defaults to `error` is lowered
  rules: {
    [MESSAGE_ID]: 'warn',
    'ae-missing-release-tag': 'off',
    'tsdoc-undefined-tag': 'off',
  },
})

const violations = new Map(
  messages
    .filter((message) => message.messageId === MESSAGE_ID)
    .map((message) => [toViolation(message), message.text]),
)
const found = new Set(violations.keys())
const unexpected = [...found.difference(ALLOWED)]
const stale = [...ALLOWED.difference(found)]

if (unexpected.length > 0) {
  console.error(`${MESSAGE_ID}: ${unexpected.length} new violation(s)\n`)
  console.error(
    unexpected.map((violation) => `  ${violation}\n    ${violations.get(violation)}`).join('\n'),
  )
  console.error(
    '\nPromote the referenced type to the release tag of the symbol that references it, or add the pair to ALLOWED in scripts/releaseTagAllowList.mjs with the reason it cannot be promoted yet.',
  )
}

if (stale.length > 0) {
  console.error(
    `\nRemove these fixed violations from ALLOWED in ${path.relative(process.cwd(), fileURLToPath(new URL('./releaseTagAllowList.mjs', import.meta.url)))}:\n`,
  )
  console.error(stale.map((violation) => `  ${violation}`).join('\n'))
}

if (unexpected.length > 0 || stale.length > 0) process.exitCode = 1
