/**
 * Generates type-only export tombstones into the `sanity` package entry barrels.
 *
 * Tombstones are `export declare const Name: Tombstone<'…'>` / `export type Name = Tombstone<'…'> & {}`
 * with a `@deprecated` JSDoc that names the replacement using a public import path (`sanity`,
 * `sanity/structure`, … — never a relative or `src/` path). The `Tombstone` type carries a short
 * form of the message, which TypeScript prints in the error at every use. `declare` emits nothing
 * into the JS bundles (v7's size goal); do not turn these into runtime stubs or re-exports from
 * a separate module — TypeScript emits a runtime re-export for those and the name then
 * fails to link at runtime.
 *
 * Usage (from repo root or this package):
 *   node packages/sanity/src/_exports/tombstones/generate.mjs
 *
 * After editing `manifest.json`, re-run this script, then `pnpm lint:fix` on the touched
 * files. See AGENTS.md ("Export tombstones (v7)").
 *
 * Every value tombstone whose name one of the manifest's `movedToPackages` exports at runtime
 * gets the message that points there, written back to `manifest.json`, so it reads the built
 * `@sanity/types` (`pnpm --filter @sanity/types build`).
 */
import {readFileSync, writeFileSync} from 'node:fs'

import {BEGIN, END, HEADER, listTombstoneTargets, MANIFEST_PATH, readManifest} from './entries.mjs'

/** @typedef {import('./entries.mjs').Tombstone} Tombstone */

/**
 * @param {string} packageName
 * @returns {Promise<Set<string>>}
 */
async function readRuntimeExports(packageName) {
  try {
    return new Set(Object.keys(await import(packageName)))
  } catch (cause) {
    throw new Error(
      `Could not load ${packageName}. Install and build it first: pnpm install && pnpm --filter ${packageName} build`,
      {cause},
    )
  }
}

/** @param {string} entry */
function entryImportPath(entry) {
  return entry === '.' ? 'sanity' : `sanity/${entry.slice(2)}`
}

/**
 * @param {string} packageName
 * @param {string} entry
 * @param {string} name
 */
function movedToPackageMessage(packageName, entry, name) {
  return `Moved to \`${packageName}\`. Import \`{${name}}\` from \`${packageName}\` instead of \`${entryImportPath(entry)}\`.`
}

/**
 * Sets the message of one tombstone in the manifest's source text, leaving the rest of the file
 * (formatting, escapes) untouched.
 *
 * @param {string} source
 * @param {string} entry
 * @param {string} name
 * @param {string} message
 */
function replaceManifestMessage(source, entry, name, message) {
  const start = source.indexOf(`\n    ${JSON.stringify(entry)}: [`)
  const end = source.indexOf('\n    ]', start)
  if (start === -1 || end === -1) throw new Error(`manifest.json has no "${entry}" list`)
  const block = source.slice(start, end)
  const pattern = new RegExp(
    `("name": ${JSON.stringify(name).replace(/[$]/g, '\\$&')},\\s*"kind": "value",\\s*"message": )"(?:[^"\\\\]|\\\\.)*"`,
  )
  if (!pattern.test(block)) throw new Error(`manifest.json has no "${name}" value in "${entry}"`)
  const updated = block.replace(pattern, (_match, prefix) => `${prefix}${JSON.stringify(message)}`)
  return `${source.slice(0, start)}${updated}${source.slice(end)}`
}

/**
 * @param {ReturnType<typeof listTombstoneTargets>} targets
 */
async function applyMovedToPackageMessages(targets) {
  const packages = await Promise.all(
    readManifest().movedToPackages.map(async (packageName) => ({
      packageName,
      exports: await readRuntimeExports(packageName),
    })),
  )
  let manifestSource = readFileSync(MANIFEST_PATH, 'utf8')
  /** @type {Map<string, number>} */
  const changed = new Map()
  for (const {entry, tombstones} of targets) {
    for (const tombstone of tombstones) {
      if (tombstone.kind !== 'value') continue
      const home = packages.find(({exports}) => exports.has(tombstone.name))
      if (!home) continue
      const message = movedToPackageMessage(home.packageName, entry, tombstone.name)
      if (tombstone.message === message) continue
      tombstone.message = message
      manifestSource = replaceManifestMessage(manifestSource, entry, tombstone.name, message)
      changed.set(home.packageName, (changed.get(home.packageName) ?? 0) + 1)
    }
  }
  if (changed.size) {
    writeFileSync(MANIFEST_PATH, manifestSource)
    for (const [packageName, count] of changed) {
      console.warn(
        `updated ${MANIFEST_PATH} (pointed ${count} message${count === 1 ? '' : 's'} at ${packageName})`,
      )
    }
  }
}

/**
 * Not exported from the entry, so it is no API. Each block declares its own copy, because
 * `build.mjs` appends the block to the built `.d.ts` as it is.
 */
const TOMBSTONE_TYPE = `declare const TOMBSTONE: unique symbol
type Tombstone<Message extends string> = {readonly [TOMBSTONE]: Message}
`

/**
 * Values the published `@sanity/cli-core` typings read from the root entry as
 * `ReturnType<typeof X>` and `Parameters<typeof X>`, which `sanity/cli` pulls into every studio
 * through `@sanity/cli`. Those need a function type: `never` satisfies it and `Tombstone` does not,
 * so these stay `never` until `@sanity/cli-core` reads them elsewhere, or every studio type checked
 * with `skipLibCheck: false` fails inside `@sanity/cli-core`.
 */
const READ_BY_CLI_CORE_TYPINGS = new Set([
  'createDefaultIcon',
  'generateStudioManifest',
  'resolveConfig',
])

/**
 * TypeScript cuts a type longer than 320 characters out of an error message, and prints this one
 * as `Tombstone<"…">`.
 */
const MAX_PRINTED_TYPE_LENGTH = 319

const LAZY_ONLY_ENTRY =
  /`sanity\/_dangerously_use_private_internals_that_do_not_follow_semver\/(?:lazy|structure)`/
const LAZY_HINT = ' Import from that entry only in lazily loaded code.'

/**
 * The text of `message` up to the end of its first sentence or the first colon outside a code
 * span, ending in a full stop.
 *
 * @param {string} message
 */
function firstClause(message) {
  let inCode = false
  for (let index = 0; index < message.length; index++) {
    const char = message[index]
    if (char === '`') inCode = !inCode
    else if (!inCode && (char === ':' || char === '.') && message[index + 1] === ' ') {
      return `${message.slice(0, index)}.`
    }
  }
  return message.endsWith('.') ? message : `${message}.`
}

/**
 * The message the `Tombstone` type carries: a short form of the `@deprecated` message that names
 * the export, the entry it left, and where it went or what to use instead. The `@deprecated`
 * message keeps the details.
 *
 * @param {string} entry
 * @param {Tombstone} tombstone
 */
function typeMessage(entry, {name, message}) {
  const from = entryImportPath(entry)
  const moved = /^Moved to `([^`]+)`\./.exec(message)
  if (moved) {
    const hint = message.includes('loaded lazily') ? LAZY_HINT : ''
    return `\`${name}\` moved from \`${from}\` to \`${moved[1]}\`.${hint}`
  }
  const removed = /^Removed in v7\. /.exec(message)
  if (!removed) {
    throw new Error(
      `The "${name}" tombstone in "${entry}" must start with "Moved to \`…\`." or "Removed in v7.": ${message}`,
    )
  }
  const instruction = firstClause(message.slice(removed[0].length))
  const hint = LAZY_ONLY_ENTRY.test(instruction) && !instruction.includes('lazily') ? LAZY_HINT : ''
  return `\`${name}\` was removed from \`${from}\` in v7. ${instruction}${hint}`
}

/**
 * A string literal quoted the way oxfmt prints it: single quotes, unless that needs more escapes.
 *
 * @param {string} text
 */
function quote(text) {
  const singles = text.split("'").length - 1
  const doubles = text.split('"').length - 1
  const mark = singles > doubles ? '"' : "'"
  return `${mark}${text.replaceAll('\\', '\\\\').replaceAll(mark, `\\${mark}`)}${mark}`
}

/**
 * @param {string} entry
 * @param {Tombstone} tombstone
 */
function renderTombstone(entry, tombstone) {
  const {name, kind, message, removed} = tombstone
  const text = typeMessage(entry, tombstone)
  if (`Tombstone<${JSON.stringify(text)}>`.length > MAX_PRINTED_TYPE_LENGTH) {
    throw new Error(
      `The "${name}" tombstone in "${entry}" is too long for TypeScript to print in full: ${text}`,
    )
  }
  const why = removed ? `// ${removed}\n` : ''
  const doc = `${why}/**\n * @deprecated ${message}\n */`
  if (entry === '.' && READ_BY_CLI_CORE_TYPINGS.has(name)) {
    return `${doc}\nexport declare const ${name}: never`
  }
  const type = `Tombstone<${quote(text)}>`
  if (kind === 'type') {
    // A bare `Tombstone<…>` alias makes TypeScript print the alias name in errors instead of the
    // message; `& {}` resolves to the same type without taking the alias name.
    const declaration = `export type ${name} = ${type} & {}`
    return `${doc}\n${declaration.length > 100 ? `export type ${name} =\n  ${type} & {}` : declaration}`
  }
  return `${doc}\nexport declare const ${name}: ${type}`
}

/**
 * @param {string} entry
 * @param {Tombstone[]} tombstones
 */
function renderBlock(entry, tombstones) {
  const body = tombstones
    .toSorted((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .map((tombstone) => renderTombstone(entry, tombstone))
    .join('\n')
  return `${HEADER}${TOMBSTONE_TYPE}${body}\n${END}\n`
}

/**
 * @param {string} source
 * @param {string} block
 */
function upsertBlock(source, block) {
  const begin = source.indexOf(BEGIN)
  const end = source.indexOf(END)
  if (begin !== -1 && end !== -1 && end > begin) {
    return `${source.slice(0, begin)}${block.trimEnd()}\n${source.slice(end + END.length).replace(/^\n/, '')}`
  }
  const trimmed = source.replace(/\s*$/, '')
  return `${trimmed}\n\n${block}`
}

const targets = listTombstoneTargets()
await applyMovedToPackageMessages(targets)

for (const {entry, source: path, tombstones} of targets) {
  if (!tombstones.length) continue
  const source = readFileSync(path, 'utf8')
  writeFileSync(path, upsertBlock(source, renderBlock(entry, tombstones)))
  console.warn(`updated ${path} (${tombstones.length} tombstones)`)
}
