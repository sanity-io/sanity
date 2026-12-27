/**
 * Fails when an exported declaration references a type with a narrower release tag than its own
 * (API Extractor's `ae-incompatible-release-tags`), for example a `@public` function taking a
 * `@beta` options type. A referenced declaration counts when any entry of the package exports it,
 * and never when none does. Runs against the built `lib/*.d.ts`, so build the package first.
 *
 * Usage (from `packages/sanity`): node scripts/checkReleaseTags.mjs
 */
import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

import {ALLOWED} from './releaseTagAllowList.mjs'
import {findReleaseTagViolations, MESSAGE_ID} from './releaseTagViolations.mjs'

const PACKAGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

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

const violations = await findReleaseTagViolations({
  cwd: PACKAGE_DIR,
  entryDtsFiles: listEntryDtsFiles(),
  tsconfig: 'tsconfig.lib.json',
})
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
