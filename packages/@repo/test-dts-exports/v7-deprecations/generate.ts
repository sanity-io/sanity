/**
 * Writes `packages/sanity/src/_exports/v7Deprecations.json`, the `@deprecated` text of every
 * public export that Studio v7 removes or moves (SAPP-5162), by entry and name. Fetch the other
 * major's branch first (`BRANCH_REFS.other` in `export-rules/entries.ts`), then:
 *
 *   pnpm --filter @repo/test-dts-exports generate:v7-deprecations
 *
 * The build adds each text to the entry's built `.d.ts` only (`deprecatedExports` in
 * `@repo/tsdown.config`), on the specifier of its `export {…}` statement. TypeScript reads it there
 * for code that imports the name from that entry, so the internals entries keep exporting the
 * same declaration without a deprecation, the name keeps its identity (a consumer's declaration
 * emit can still name the type through `sanity`), and the source barrels, which the package's own
 * code and the dev studios resolve, stay as they are.
 *
 * Which names: every name a public entry re-exports by name that v7 does not export from the same
 * entry, or exports only as a type where v6 exports a value (`export type *`), read from the other
 * branch through git, as the `missing-deprecation` rule reads it. That includes names declared in
 * another package, which the rule does not require a deprecation for.
 * The text comes from v7's tombstone manifest, and names the entry to import from only when v7
 * moved the name there (`movedTo` in `export-rules/v6.ts`), or the package its tombstone moved it
 * to: a homonym another v7 entry exports gets the removal text. A name whose declaration already
 * has a `@deprecated` tag is left out: its text is the one in the source. Names an entry only
 * re-exports with `export *` have no specifier for the build to write a text onto. A type-only
 * export v7 has to keep (`export-rules/typeOnly.ts`) gets no text, even while v7 still tombstones it.
 */
import fs from 'node:fs'
import path from 'node:path'

import {Node, Project, type SourceFile} from 'ts-morph'

import {REPO_ROOT} from '../export-rules/check'
import {gitReader, namesOf, readSourceKinds, readSourceOrigins} from '../export-rules/engine'
import {BRANCH_REFS, MAJOR} from '../export-rules/entries'
import {
  isPublicEntry,
  readPublishedDeprecations,
  readTypeDeclarations,
  sourceFiles,
  typeOnlyRemovalReason,
} from '../export-rules/typeOnly'
import {movedTo, readTombstoneMessages, withoutTombstoneBlocks} from '../export-rules/v6'
import {deprecationText} from './text'

if (MAJOR !== 'v6') {
  throw new Error(
    `The v7 deprecations are written on the v6 branch, from what v7 removes. On ${MAJOR}, _exports/v7Deprecations.json stays empty.`,
  )
}

const SANITY_SRC = path.join(REPO_ROOT, 'packages/sanity/src')
const OUTPUT = path.join(SANITY_SRC, '_exports/v7Deprecations.json')

/**
 * The public entries v7 changes, with their source barrel. `sanity/dashboard` and
 * `sanity/media-library` are left out: v7 makes no breaking change to them, so nothing they export
 * is deprecated for v7.
 */
const ENTRIES = {
  'sanity': 'index.ts',
  'sanity/desk': 'desk.ts',
  'sanity/presentation': 'presentation.ts',
  'sanity/router': 'router.ts',
  'sanity/structure': 'structure.ts',
} as const

const project = new Project({skipAddingFilesFromTsConfig: true, skipFileDependencyResolution: true})
const sourceFile = (file: string): SourceFile =>
  project.getSourceFile(file) ?? project.addSourceFileAtPath(file)

function resolveModule(fromFile: string, specifier: string): string | undefined {
  const base = path.resolve(path.dirname(fromFile), specifier)
  return [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((file) =>
    fs.existsSync(file),
  )
}

/** A relative module, or a `sanity` entry by its source barrel (`sanity/_singletons`). */
function resolveSpecifier(fromFile: string, specifier: string): string | undefined {
  if (specifier.startsWith('.')) return resolveModule(fromFile, specifier)
  const entry = /^sanity(?:\/(.+))?$/.exec(specifier)
  if (!entry) return undefined
  const barrel = path.join(SANITY_SRC, '_exports', `${entry[1] ?? 'index'}.ts`)
  return fs.existsSync(barrel) ? barrel : undefined
}

/** The top-level declarations of a module named `name`, exported ones only when asked. */
function localDeclarations(file: string, name: string, exportedOnly: boolean): Node[] {
  const source = sourceFile(file)
  return [
    ...source.getFunctions(),
    ...source.getClasses(),
    ...source.getInterfaces(),
    ...source.getTypeAliases(),
    ...source.getEnums(),
    ...source.getModules(),
    ...source.getVariableDeclarations(),
  ].filter((node) => {
    if ((node as {getName?: () => string | undefined}).getName?.() !== name) return false
    if (!exportedOnly) return true
    return Node.isVariableDeclaration(node)
      ? Boolean(node.getVariableStatement()?.isExported())
      : Boolean((node as {isExported?: () => boolean}).isExported?.())
  })
}

/** The declarations a module exports under `name`, following `export {x} from` and renames. */
function findDeclarations(file: string, name: string, depth = 0): {file: string; nodes: Node[]} {
  if (depth > 10) return {file, nodes: []}
  const nodes = localDeclarations(file, name, true)
  if (nodes.length > 0) return {file, nodes}
  for (const declaration of sourceFile(file).getExportDeclarations()) {
    for (const specifier of declaration.getNamedExports()) {
      if ((specifier.getAliasNode()?.getText() ?? specifier.getName()) !== name) continue
      const moduleSpecifier = declaration.getModuleSpecifierValue()
      if (!moduleSpecifier) {
        const local = localDeclarations(file, specifier.getName(), false)
        return local.length > 0
          ? {file, nodes: local}
          : findImported(file, specifier.getName(), depth)
      }
      const target = resolveSpecifier(file, moduleSpecifier)
      return target ? findDeclarations(target, specifier.getName(), depth + 1) : {file, nodes: []}
    }
  }
  return {file, nodes: []}
}

/** The declarations behind a local name a module imports and then exports (`export {X}`). */
function findImported(file: string, local: string, depth: number): {file: string; nodes: Node[]} {
  for (const declaration of sourceFile(file).getImportDeclarations()) {
    for (const specifier of declaration.getNamedImports()) {
      if ((specifier.getAliasNode()?.getText() ?? specifier.getName()) !== local) continue
      const target = resolveSpecifier(file, declaration.getModuleSpecifierValue())
      return target ? findDeclarations(target, specifier.getName(), depth + 1) : {file, nodes: []}
    }
  }
  return {file, nodes: []}
}

function isDeprecated(nodes: Node[]): boolean {
  return nodes.some((node) => {
    const host = Node.isVariableDeclaration(node) ? node.getVariableStatement() : node
    return Node.isJSDocable(host)
      ? host
          .getJsDocs()
          .some((doc) => doc.getTags().some((tag) => tag.getTagName() === 'deprecated'))
      : false
  })
}

/** `sanity/desk` goes away as a whole on v7, and its texts say so first. */
function deskText(targets: string[]): string {
  return targets.length > 0
    ? `Studio v7 removes \`sanity/desk\` and moves this to \`${targets[0]}\`. Import it from there, which works on v6 and v7.`
    : 'Studio v7 removes `sanity/desk` and this export.'
}

const v7Read = withoutTombstoneBlocks(gitReader(REPO_ROOT, BRANCH_REFS.other))
const v7Kinds = readSourceKinds(v7Read, () => true)
const v7 = namesOf(v7Kinds)
const v7Origins = readSourceOrigins(v7Read, () => true)
const messages = readTombstoneMessages(v7Read)

const v7Files = sourceFiles(REPO_ROOT, BRANCH_REFS.other)

const v6Read = (repoPath: string) => {
  const file = path.join(REPO_ROOT, repoPath)
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
}
const v6Kinds = readSourceKinds(v6Read, (entry) => entry in ENTRIES)
const v6Declarations = readTypeDeclarations(v6Read, (entry) => entry in ENTRIES)
const deprecatedBy = readPublishedDeprecations()

const texts: Record<string, Record<string, string>> = {}
for (const [entry, barrel] of Object.entries(ENTRIES)) {
  const barrelFile = path.join(SANITY_SRC, '_exports', barrel)
  const names: Record<string, string> = {}
  for (const declaration of sourceFile(barrelFile).getExportDeclarations()) {
    if (!declaration.getModuleSpecifierValue()) continue
    for (const specifier of declaration.getNamedExports()) {
      const name = specifier.getAliasNode()?.getText() ?? specifier.getName()
      if (
        v7.get(entry)?.has(name) &&
        !(v6Kinds.get(entry)?.get(name) === 'value' && v7Kinds.get(entry)?.get(name) === 'type')
      ) {
        continue
      }
      const found = findDeclarations(barrelFile, name)
      if (isDeprecated(found.nodes)) continue
      const origin = found.nodes.length > 0 ? path.relative(REPO_ROOT, found.file) : null
      if (
        isPublicEntry(entry) &&
        v6Kinds.get(entry)?.get(name) === 'type' &&
        !typeOnlyRemovalReason(entry, name, v6Declarations(entry, name), {
          read: v7Read,
          files: v7Files,
          deprecations: deprecatedBy,
        })
      ) {
        continue
      }
      const targets = movedTo(entry, name, v7, {
        v6Origins: new Map([[entry, new Map([[name, origin]])]]),
        v7Origins,
        messages,
      })
      names[name] =
        entry === 'sanity/desk'
          ? deskText(targets)
          : deprecationText(messages.get(entry)?.get(name), targets)
    }
  }
  if (Object.keys(names).length > 0) {
    texts[entry] = Object.fromEntries(Object.entries(names).sort(([a], [b]) => (a < b ? -1 : 1)))
  }
}
fs.writeFileSync(OUTPUT, `${JSON.stringify(texts, null, 2)}\n`)
for (const [entry, names] of Object.entries(texts)) {
  console.log(`${entry}: ${Object.keys(names).length}`)
}
console.log(
  `${Object.values(texts).reduce((sum, names) => sum + Object.keys(names).length, 0)} names`,
)
